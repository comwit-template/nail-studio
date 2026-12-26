import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { salonFixture } from './salon-fixture'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedSalon } from '../scripts/seed/salon'
import { addDays, kstToday, minuteOf, momentOf, startsOn, weekday } from '@/lib/booking'
import { visitDays, workOf, type Artist, type BookingInput, type LookPick } from '@/lib/salon'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminSalon } from '@/services/admin/api/salon'
import { adminArtist } from '@/services/admin/api/artist'
import { adminMedia } from '@/services/admin/api/media'
import { booking } from '@/services/app/api/booking'
import { salon } from '@/services/app/api/salon'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }
const LONG = '긴 시술'

let close: () => void
let artists: Record<string, Artist>
let phone = 0

/** 화면에서 보내는 것과 같은 신청. 사흘 뒤가 기본이다. */
async function request(slug: string, start: string, change: Partial<BookingInput> = {}): Promise<BookingInput> {
  const { questions, salon: info } = await salon.find()
  const pick = { look: change.look ?? null, serviceIds: change.serviceIds ?? (change.look ? [] : ['짧은 시술']) }
  const work = workOf(info, pick)
  return {
    ...pick,
    artistId: artists[slug].id,
    day: day(3),
    start: minuteOf(start),
    minutes: work?.minutes ?? 0,
    price: work?.price ?? 0,
    name: '김결',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])),
    agreed: true,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
const takenSlots = async () => (await context.db!.select().from(resourceSlots)).map(({ slot }) => slot.slice(11)).sort()
const sheetOn = async (slug: string, offset = 3) => (await booking.calendar()).artists[artists[slug].id][offset]
const freeOn = async (slug: string, minutes: number, offset = 3) => {
  const { now } = await booking.calendar()
  return startsOn(await sheetOn(slug, offset), minutes, salonFixture.salon.booking, now).map((start) => momentOf(today, start).slice(11))
}
/** 관리자가 매장 정보를 고친다. */
async function editSalon(change: (info: typeof salonFixture.salon) => Partial<typeof salonFixture.salon>) {
  const content = await adminSalon.find()
  await adminSalon.save({ ...content, salon: { ...content.salon, ...change(content.salon) } })
}

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedSalon(uploads, salonFixture)
  artists = Object.fromEntries((await salon.find()).artists.map((artist) => [artist.slug, artist]))
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 아티스트를 같은 시각에 두 번 예약할 수 없다', () => {
  it('같은 시각을 원하는 요청 여덟 개가 동시에 와도 하나만 저장한다', async () => {
    const inputs = await Promise.all(Array.from({ length: 8 }, () => request('ga', '10:00', { serviceIds: [LONG] })))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/방금 다른 분|해당 시간은 마감/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    // 60분 시술과 정리 시간 10분, 10분 칸 일곱 개
    expect(await takenSlots()).toHaveLength(7)
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 일부만 겹친 시각을 막는다', async () => {
    const row = (code: string, from: string, to: string) => ({
      code, resourceId: artists.ga.id, startsAt: `${day(3)}T${from}`, endsAt: `${day(3)}T${to}`, people: 1,
      name: '김결', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 0,
    })
    const made = await Promise.all([
      bookingRepository.create('time', row('AAAA-AAAA', '10:00', '10:40')),
      bookingRepository.create('time', row('BBBB-BBBB', '10:30', '11:10')),
    ])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절한 예약은 예약 줄도, 겹치지 않은 나머지 칸도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenSlots()).toHaveLength(4)
  })
  it('길이가 다른 시술끼리도 겹치면 막고, 정리 시간이 지난 시각은 바로 받는다', async () => {
    await book('ga', '10:00', { serviceIds: [LONG] })
    // 10:00 부터 60분, 정리 10분이라 11:10 까지 찬다.
    for (const start of ['10:00', '10:30', '11:00']) await expect(book('ga', start), start).rejects.toThrow('해당 시간은 마감')
    // 앞쪽에서 들어와 겹치는 긴 시술도 막는다.
    await expect(book('ga', '09:30', { serviceIds: [LONG] })).rejects.toThrow('해당 시간은 마감')
    await expect(book('ga', '11:30')).resolves.toMatchObject({ status: 'requested', minutes: 20 })
    // 09:30 의 20분 시술은 09:50 에 끝나고 정리하면 10:00 이라 붙여서 받는다.
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
  })
  it('맞닿은 두 시각의 요청이 동시에 와도 둘 다 받는다', async () => {
    const inputs = [await request('ga', '09:30'), await request('ga', '10:00')]
    await expect(Promise.all(inputs.map((input) => booking.create(input)))).resolves.toHaveLength(2)
  })
  it('다른 아티스트는 같은 시각에 받는다', async () => {
    await book('ga', '15:00')
    await expect(book('na', '15:00')).resolves.toMatchObject({ artistName: '나선생' })
  })
})

describe('시술 시간과 아티스트마다의 시간표를 서버가 지킨다', () => {
  it('점심시간에 걸치거나 마감을 넘기는 시각을 거절한다', async () => {
    expect(await freeOn('ga', 60)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'])
    await expect(book('ga', '13:00')).rejects.toThrow('시술 시간에 맞지 않는')
    await expect(book('ga', '12:30', { serviceIds: [LONG] })).rejects.toThrow('시술 시간에 맞지 않는')
    await expect(book('ga', '17:30', { serviceIds: [LONG] })).rejects.toThrow('시술 시간에 맞지 않는')
    // 시술이 점심 전에 끝나면 정리 시간은 점심에 걸쳐도 된다.
    await expect(book('ga', '12:00', { serviceIds: [LONG] })).resolves.toBeTruthy()
    await expect(book('ga', '14:00')).resolves.toBeTruthy()
  })
  it('아티스트마다 다른 시간표를 따르고, 맡지 않는 시술을 받지 않는다', async () => {
    expect((await sheetOn('na')).windows).toEqual([[840, 1080]])
    await expect(book('na', '10:00')).rejects.toThrow('시술 시간에 맞지 않는')
    await expect(book('na', '15:00', { serviceIds: [LONG] })).rejects.toThrow('받지 않는 시술')
    await expect(book('na', '14:00')).resolves.toBeTruthy()
  })
  it('매장이 쉬는 날에는 어떤 아티스트도 받지 않는다', async () => {
    await editSalon(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '학회' }, { day: day(4).slice(5), name: '개원 기념일' }] } }))
    for (const slug of ['ga', 'na']) {
      await expect(book(slug, '15:00')).rejects.toThrow('시술이 없는 날')
      await expect(book(slug, '15:00', { day: day(4) })).rejects.toThrow('시술이 없는 날')
      await expect(book(slug, '15:00', { day: day(5) })).resolves.toBeTruthy()
    }
    const { salon: info, artists: views } = await salon.find()
    expect(visitDays(info, views, await booking.calendar()).slice(3, 6).map(({ state }) => state)).toEqual(['closed', 'closed', 'open'])
  })
  it('쉬는 요일을 바꾸면 달력과 신청에 바로 쓴다', async () => {
    const { id: _id, ...input } = (await adminArtist.findAll())[0]
    const off = weekday(day(3))
    await adminArtist.save(artists.ga.id, { ...input, week: input.week.map((hour, index) => (index === off ? { ...hour, open: false } : { ...hour, opensAt: 600 })) })
    expect((await sheetOn('ga')).windows).toEqual([])
    await expect(book('ga', '15:00')).rejects.toThrow('시술이 없는 날')
    // 여는 시각을 바꿔도 옛 시간이 남지 않는다.
    expect((await sheetOn('ga', 4)).windows).toEqual([[600, 780], [840, 1080]])
  })
  it('지난 날, 너무 먼 날, 간격에 맞지 않는 시각을 거절한다', async () => {
    await expect(book('ga', '10:00', { day: day(-1) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:00', { day: day(90) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:10')).rejects.toThrow('예약 시간을 다시')
    await expect(book('ga', '10:00', { start: 605 })).rejects.toThrow('10분 단위')
    await expect(book('ga', '10:00', { day: '2026-02-30' })).rejects.toThrow('날짜를 골라')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('화면이 보낸 시간과 값을 믿지 않고, 값과 동의, 필수 질문을 확인한다', async () => {
    await expect(book('ga', '10:00', { minutes: 10 })).rejects.toThrow('시간이나 비용이 변경됐습니다')
    await expect(book('ga', '10:00', { agreed: false as true })).rejects.toThrow('개인정보')
    await expect(book('ga', '10:00', { price: 1 })).rejects.toThrow('비용이 변경됐습니다')
    await expect(book('ga', '10:00', { serviceIds: ['짧은 시술', '없는 시술'], minutes: 20, price: 10_000 })).rejects.toThrow('받지 않는 시술')
    await expect(book('ga', '10:00', { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book('ga', '10:00', { phone: '1234' })).rejects.toThrow('전화번호')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (const start of ['09:00', '09:30', '10:00', '10:30', '11:00']) await book('ga', start, { phone: '010-1111-1111' })
    await expect(book('ga', '14:00', { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 누가 무엇을 예약했는지 나오지 않는다', async () => {
    await book('ga', '10:00', { name: '비밀손님' })
    await adminCalendar.block({ artistId: artists.ga.id, days: [day(3)], from: 900, to: 960, reason: '비밀사정' })
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toMatch(/비밀|짧은 시술/)
    expect((await sheetOn('ga')).busy).toEqual([[600, 630], [900, 960]])
    expect(Object.keys(await sheetOn('ga'))).toEqual(['day', 'windows', 'busy'])
  })
})

/** 손끝에 올려 본 모습 */
const look = (designId: string, change: Partial<LookPick> = {}): LookPick => ({ designId, colorId: 'blue', shape: 'almond', length: 'medium', ...change })

describe('손끝에 올려 본 그대로 한 예약으로 잡는다', () => {
  it('색과 모양, 길이가 예약에 남고, 길게 하면 연장 시간과 값을 서버가 더한다', async () => {
    // 물결: 긴 시술 60분 + 연장 20분 + 제거 10분. 정리 10분까지 10칸.
    const made = await book('ga', '10:00', { look: look('ripple', { length: 'long' }), serviceIds: ['제거'] })
    expect(made).toMatchObject({ design: '물결', look: '파랑, 아몬드, 길게', services: ['긴 시술', '연장', '제거'], minutes: 90, price: 85_000 })
    expect(await booking.find(made.code, made.phone)).toMatchObject({ design: '물결', look: '파랑, 아몬드, 길게' })
    expect(await takenSlots()).toHaveLength(10)
    for (const start of ['10:30', '11:00', '11:30']) await expect(book('ga', start), start).rejects.toThrow('해당 시간은 마감')
    await expect(book('ga', '12:00')).resolves.toBeTruthy()
  })
  it('이어서 비지 않는 시각에는 긴 디자인을 받지 않는다', async () => {
    await book('ga', '11:00')
    await expect(book('ga', '10:00', { look: look('ripple', { length: 'long' }) })).rejects.toThrow('해당 시간은 마감')
    await expect(book('ga', '12:30', { look: look('ripple') })).rejects.toThrow('시술 시간에 맞지 않는')
    await expect(book('ga', '14:00', { look: look('ripple') })).resolves.toMatchObject({ minutes: 60 })
  })
  it('그 시술을 하지 않는 아티스트에게는 예약되지 않는다', async () => {
    await expect(book('na', '14:00', { look: look('ripple') })).rejects.toThrow('받지 않는 시술')
    await expect(book('na', '14:00', { look: look('plain', { length: 'long' }) })).rejects.toThrow('받지 않는 시술')
    await expect(book('na', '14:00', { look: look('plain') })).resolves.toMatchObject({ design: '단정', minutes: 20, price: 10_000 })
  })
  it('없는 색과 디자인, 디자인에 섞은 다른 시술, 더하기만 고른 신청을 거절한다', async () => {
    const some = { minutes: 60, price: 50_000 }
    await expect(book('ga', '10:00', { look: look('ripple', { colorId: 'gone' }), ...some })).rejects.toThrow('받지 않는 시술')
    await expect(book('ga', '10:00', { look: look('gone'), ...some })).rejects.toThrow('받지 않는 시술')
    await expect(book('ga', '10:00', { look: look('ripple'), serviceIds: ['짧은 시술'], ...some })).rejects.toThrow('받지 않는 시술')
    // 연장은 '길게'에만 붙는다. 따로 담아 값을 다르게 만들 수 없다.
    await expect(book('ga', '10:00', { look: look('ripple'), serviceIds: ['연장'], ...some })).rejects.toThrow('받지 않는 시술')
    await expect(book('ga', '10:00', { serviceIds: ['제거'], minutes: 10, price: 5_000 })).rejects.toThrow('받지 않는 시술')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
})

describe('예약의 상태', () => {
  it('신청한 분은 예약번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book('ga', '10:00')
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book('na', '15:00')
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book('na', '15:00')).resolves.toBeTruthy()
  })
  it('취소하면 시각이 다시 열리고, 그 사이 찼으면 되살릴 수 없다', async () => {
    const first = await book('ga', '10:00')
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect(await takenSlots()).toHaveLength(0)
    const second = await book('ga', '10:00', { serviceIds: [LONG] })
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    expect(await takenSlots()).toEqual(['10:00', '10:10', '10:20'])
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book('ga', '10:00')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('신청한 분의 취소와 매장의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book('ga', '10:00')
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await takenSlots()).toHaveLength(status === 'cancelled' ? 0 : 3)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 예약만 완전히 지운다', async () => {
    const mine = await book('ga', '10:00', { name: '김보름' })
    await book('na', '15:00')
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, artistName: '가선생' }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '약지에 점 하나 더')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('마친 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book('ga', '10:00')
    const content = await adminSalon.find()
    const [artist] = await adminArtist.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.block({ artistId: artist.id, days: [day(3)], from: 600, to: 660, reason: '' }),
        () => adminCalendar.unblock([artist.id]),
        () => adminArtist.findAll(),
        () => adminArtist.save(artist.id, artist),
        () => adminArtist.reorder([artist.id]),
        () => adminSalon.find(),
        () => adminSalon.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('막은 시간은 예약되지 않고, 예약이 하나라도 섞이면 아무 날도 막지 않는다', async () => {
    const artistId = artists.ga.id
    await adminCalendar.block({ artistId, days: [day(3), day(4)], from: 600, to: 720, reason: '학회' })
    await expect(book('ga', '10:30')).rejects.toThrow('해당 시간은 마감')
    await expect(book('ga', '09:30', { serviceIds: [LONG] })).rejects.toThrow('해당 시간은 마감')
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
    await expect(book('na', '14:00')).resolves.toBeTruthy()
    await book('ga', '15:00', { day: day(5) })
    await expect(adminCalendar.block({ artistId, days: [day(6), day(5)], from: 540, to: 1080, reason: '휴가' })).rejects.toThrow('예약이 있거나')
    const [sheets] = (await adminCalendar.find(day(3), day(7))).artists.filter(({ id }) => id === artistId)
    expect(sheets.days.map(({ blocks, visits }) => [blocks.map(({ from, to, reason }) => [from, to, reason]), visits.map(({ from, name }) => [from, name])])).toEqual([
      [[[600, 720, '학회']], [[570, '김결']]], [[[600, 720, '학회']], []], [[], [[900, '김결']]], [[], []],
    ])
    await adminCalendar.unblock([sheets.days[0].blocks[0].id])
    await expect(book('ga', '10:30')).resolves.toBeTruthy()
    await expect(book('ga', '10:30', { day: day(4) })).rejects.toThrow('해당 시간은 마감')
  })
  it('한 달을 하루 종일 막아도 저장하고, 첫 화면에는 그 아티스트 없이 센 상태가 나온다', async () => {
    const days = Array.from({ length: 31 }, (_, index) => day(index + 1))
    for (const slug of ['ga', 'na']) await adminCalendar.block({ artistId: artists[slug].id, days, from: 540, to: 1080, reason: '공사' })
    const { salon: info, artists: views } = await salon.find()
    expect(new Set(visitDays(info, views, await booking.calendar()).slice(1, 32).map(({ state }) => state))).toEqual(new Set(['full']))
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request('ga', '10:00')
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block({ artistId: artists.ga.id, days: [day(3)], from: 540, to: 1080, reason: '' })])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('예약이 남은 날은 쉬는 날로 바꿀 수 없다', async () => {
    const mine = await book('ga', '10:00')
    const close = () => editSalon(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '휴무' }] } }))
    await expect(close()).rejects.toThrow('예약이 있어요')
    const { id, ...input } = (await adminArtist.findAll())[0]
    const rest = { ...input, week: input.week.map((hour, index) => (index === weekday(day(3)) ? { ...hour, open: false } : hour)) }
    await expect(adminArtist.save(id, rest)).rejects.toThrow('예약이 있어요')
    await expect(adminArtist.save(id, { ...input, active: false })).rejects.toThrow('남은 예약')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminArtist.save(id, rest)
    await expect(close()).resolves.toBeUndefined()
  })
  it('아티스트를 더하고 차례를 바꾸고 숨긴다', async () => {
    const list = await adminArtist.findAll()
    const { id, ...na } = list.find(({ name }) => name === '나선생')!
    await adminArtist.reorder([id, ...list.filter((item) => item.id !== id).map((item) => item.id)])
    expect((await salon.find()).artists[0].name).toBe('나선생')
    await adminArtist.save(null, { ...na, name: '다선생' })
    expect((await salon.find()).artists.at(-1)!.name).toBe('다선생')
    await adminArtist.save(id, { ...na, active: false })
    expect((await salon.find()).artists.map(({ name }) => name)).toEqual(['가선생', '다선생'])
    await expect(book('na', '14:00')).rejects.toThrow('받지 않는 시술')
  })
  it('올린 사진만 쓰고, 지운 시술이나 색이 남은 디자인은 저장하지 않는다', async () => {
    const [first, ...rest] = salonFixture.salon.designs
    await expect(editSalon(({ designs }) => ({ designs: designs.map((design) => ({ ...design, image: { ...design.image, url: 'https://other.invalid/a.webp' } })) }))).rejects.toThrow('올린 사진만')
    await expect(editSalon(({ colors }) => ({ colors: colors.filter(({ id }) => id !== first.colorId) }))).rejects.toThrow('지운 색이')
    await expect(editSalon(({ services }) => ({ services: services.filter(({ id }) => id !== rest[0].serviceId) }))).rejects.toThrow('시술을 다시')
  })
  it('매장 정보와 예약 질문을 고치면 화면과 신청에 바로 쓴다', async () => {
    const content = await adminSalon.find()
    await adminSalon.save({
      salon: { ...content.salon, koreanName: '새 이름', booking: { ...content.salon.booking, months: 1, step: 60 } },
      questions: [{ ...content.questions[0], label: '처음 오세요?' }, { id: null, label: '보호자 이름', kind: 'text', options: [], required: false }],
    })
    const saved = await salon.find()
    expect(saved.salon.koreanName).toBe('새 이름')
    expect((await booking.calendar()).artists[artists.ga.id].length).toBeLessThan(33)
    await expect(book('ga', '10:30')).rejects.toThrow('예약 시간을 다시')
    const made = await book('ga', '10:00', { answers: { [saved.questions[0].id]: '네', [saved.questions[1].id]: '김보호' } })
    expect(made.answers).toEqual([{ label: '처음 오세요?', value: '네' }, { label: '보호자 이름', value: '김보호' }])
  })
})

describe('담당 아티스트와 방문 상담', () => {
  it('상담 시간과 참고 사진만 남기고 시술과 중복 예약을 막는다', async () => {
    const service = { id: 'consult', name: '디자인 상담', kind: 'consult' as const, line: '', minutes: 30, price: 5000 }
    await editSalon((info) => ({ services: [...info.services, service] }))
    const { id, ...artist } = (await adminArtist.findAll())[0]
    await adminArtist.save(id, { ...artist, portfolioIds: ['ripple'], serviceIds: [...artist.serviceIds, service.id] })
    const input = await request('ga', '10:00', { referenceId: 'ripple', serviceIds: ['consult'] })
    await expect(booking.create({ ...input, price: 0 })).rejects.toThrow()
    await expect(booking.create({ ...input, serviceIds: ['consult', LONG] })).rejects.toThrow()
    await expect(booking.create({ ...input, referenceId: 'plain' })).rejects.toThrow()
    const mine = await booking.create(input)
    expect(mine).toMatchObject({ status: 'requested', consultation: true, artistId: id, reference: '물결', design: '', look: '', minutes: 30, price: 5000 })
    expect(await takenSlots()).toHaveLength(4)
    await expect(book('ga', '10:30')).rejects.toThrow()
    expect(JSON.stringify(await booking.calendar())).not.toContain('물결')
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    expect(await adminBooking.find(mine.id)).toMatchObject({ ...mine, status: 'confirmed' })
    await adminBooking.setStatus(mine.id, 'confirmed', 'done')
    expect(await booking.find(mine.code, mine.phone)).toMatchObject({ ...mine, status: 'done' })
  })
  it('동의하지 않은 후기와 연락처는 저장하지 않는다', async () => {
    const { id, ...artist } = (await adminArtist.findAll())[0]
    const visit = await book('ga', '10:00')
    const bookingCode = visit.code
    const reviews = [{ body: '익명 본문 테스트', approved: true, bookingCode }]
    const save = () => adminArtist.save(id, { ...artist, reviews })
    await expect(save()).rejects.toThrow()
    await adminBooking.setStatus(visit.id, 'requested', 'confirmed')
    await adminBooking.setStatus(visit.id, 'confirmed', 'done')
    await expect(save()).rejects.toThrow()
    vi.setSystemTime(new Date(Date.now() + 5 * 86400000))
    for (const [body, approved] of [['공개 전', false], ['연락처 010-0000-0000', true], ['@account', true]] as const)
      await expect(adminArtist.save(id, { ...artist, reviews: [{ body, approved, bookingCode }] })).rejects.toThrow()
    await expect(adminArtist.save(id, { ...artist, reviews: [...reviews, ...reviews] })).rejects.toThrow()
    await save()
    const shown = (await salon.find()).artists[0]
    expect(shown.reviews).toEqual([{ body: reviews[0].body }])
    expect(JSON.stringify(shown)).not.toContain(bookingCode)
    await adminBooking.setStatus(visit.id, 'done', 'confirmed')
    expect((await salon.find()).artists[0].reviews).toEqual([])
    await adminArtist.save(id, { ...artist, reviews: [] })
    vi.useRealTimers()
  })
})
