import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/salon'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { artistSchema, canDo, DAY_NOTE, designWork, firstLook, firstOpening, LENGTHS, lookLabel, lookOfBooking, lookQuery, pickOf, questionSchema, readLook, salonSchema, SHAPES, visitDays, visitTimes, workOf, type Length, type Shape, type VisitPick } from '@/lib/salon'
import { sampleBooking, sampleCalendar, sampleSalonApi, sampleData } from '@/lib/sample-salon'
import { nailOutline } from '@/services/app/_components/nail-shape'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { salon, artists, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openDays = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(salonSchema.safeParse(salon).error).toBeUndefined()
    for (const { slug, ...artist } of artists) expect(artistSchema.safeParse(artist).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('시술과 디자인마다 맡는 아티스트가 있고, 아티스트는 있는 것만 맡는다', () => {
    const services = salon.services.map(({ id }) => id)
    for (const id of services) expect(artists.some(({ serviceIds }) => serviceIds.includes(id)), id).toBe(true)
    for (const design of salon.designs) expect(artists.some((artist) => canDo(artist, designWork(salon, design))), design.id).toBe(true)
    for (const artist of artists) {
      expect(artist.serviceIds.filter((id) => !services.includes(id)), artist.slug).toEqual([])
      if (artist.designId) expect(salon.designs.some(({ id }) => id === artist.designId), artist.slug).toBe(true)
    }
  })
  it('효과를 약속하거나 지어낸 이력을 적지 않는다', () => {
    const words = JSON.stringify([salon, artists])
    expect(words.match(/치료|무좀|강화|재생|영양|손상 ?없|후기|할인|이벤트|무료|최고|최초|유일|1위|수상|경력|\d+년 ?차/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('손끝에 올려 보기', () => {
  it('고른 모습을 주소에 담았다가 그대로 읽고, 없는 값은 그 디자인의 처음 모습으로 돌린다', () => {
    const [design] = salon.designs
    const color = salon.colors.at(-1)!
    const look = { design, color, shape: 'square' as const, length: 'long' as const }
    expect(readLook(salon, new URLSearchParams(lookQuery(look)))).toEqual(look)
    expect(readLook(salon, new URLSearchParams({ design: design.id, color: 'x', shape: 'toString', length: '' }))).toEqual(firstLook(salon, design))
    expect(readLook(salon, new URLSearchParams({ design: 'x' }))).toBeNull()
  })
  it('예약에 남은 글로 그때의 모습을 다시 찾는다', () => {
    const look = { design: salon.designs.at(-1)!, color: salon.colors.at(-1)!, shape: 'almond' as const, length: 'short' as const }
    expect(lookOfBooking(salon, { design: look.design.name, look: lookLabel(look) })).toEqual(look)
    expect(lookOfBooking(salon, { design: look.design.name, look: '없는 색, 오벌, 짧게' })).toBeNull()
    expect(lookOfBooking(salon, { design: '', look: '' })).toBeNull()
  })
  it('길게에만 연장이 붙고, 모양과 색은 시간과 값을 바꾸지 않는다', () => {
    const extension = salon.services.find(({ id }) => id === salon.extensionId)!
    for (const design of salon.designs) {
      const priceOf = (shape: Shape, length: Length, colorId: string) => workOf(salon, { look: { designId: design.id, colorId, shape, length }, serviceIds: [] })!.price
      const base = salon.services.find(({ id }) => id === design.serviceId)!.price
      for (const shape of Object.keys(SHAPES) as Shape[])
        for (const length of Object.keys(LENGTHS) as Length[])
          for (const { id } of salon.colors) expect(priceOf(shape, length, id)).toBe(base + (length === 'long' ? extension.price : 0))
    }
  })
  it('손톱 다섯 자리는 사진 안에 있고 서로 겹치지 않으며, 길게 해도 화면 위로 나가지 않는다', () => {
    for (const { id, image, nails } of salon.hands) {
      expect(image.width / image.height, id).toBeCloseTo(0.8, 2)
      nails.forEach((nail, index) => {
        expect(nail.y < 100 / (image.width / image.height), `${id} ${index}`).toBe(true)
        for (const shape of Object.keys(SHAPES) as Shape[]) {
          const { height } = nailOutline(nail, shape, 'long')
          expect(nail.y - height * Math.cos((nail.angle * Math.PI) / 180), `${id} ${index} ${shape}`).toBeGreaterThan(0.5)
        }
        for (const other of nails.slice(index + 1)) expect(Math.abs(nail.x - other.x) > (nail.width + other.width) / 2, `${id} ${index}`).toBe(true)
      })
    }
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { artists: views } = await sampleSalonApi.find()
    for (const now of openDays) {
      const states = visitDays(salon, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.artists))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.artists[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴무는 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { artists: views } = await sampleSalonApi.find()
    const works = [null, ...salon.designs.map((design) => designWork(salon, design)), ...salon.services.map(({ id }) => workOf(salon, { look: null, serviceIds: [id] })).filter((work) => work !== null)]
    const picks: VisitPick[] = works.flatMap((work) => [null, ...views].map((artist) => ({ work, artist })))
    for (const now of openDays.slice(0, 4)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(salon, views, calendar)
      for (const pick of picks) {
        const page = visitDays(salon, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(salon, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('시술 선택 전 가장 빠른 시간은 가능한 첫날에 있고 그대로 예약 화면에도 있다', async () => {
    const { artists: views } = await sampleSalonApi.find()
    for (const now of openDays) {
      const calendar = sampleCalendar(now)
      const { day, start, artist } = firstOpening(salon, views, calendar, null)!
      expect(day).toBe(visitDays(salon, views, calendar).find(({ state }) => state === 'open')!.day)
      expect(visitTimes(salon, views, calendar, { work: null, artist }, day).some((time) => time.start === start)).toBe(true)
    }
  })
  it('디자인마다 가장 빠른 시각이 두 주 안에 있고, 걸리는 시간이 통째로 비어 있다', async () => {
    const { artists: views } = await sampleSalonApi.find()
    for (const now of openDays.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      for (const design of salon.designs) {
        const work = designWork(salon, design)
        const { artist, day, start } = firstOpening(salon, views, calendar, work)!
        expect(day <= addDays(calendar.now.day, 14), `${design.id} ${calendar.now.day}`).toBe(true)
        expect(canDo(artist, work)).toBe(true)
        const { windows, busy } = calendar.artists[artist.id].find((sheet) => sheet.day === day)!
        expect(windows.some(([from, to]) => from <= start && start + work.minutes <= to)).toBe(true)
        expect(busy.every(([from, to]) => to <= start || start + work.minutes <= from)).toBe(true)
      }
    }
  })
  it('긴 라일락 자석은 팁 연장과 젤 제거를 반영한 시간과 비용으로 예약한다', async () => {
    const { artists: views } = await sampleSalonApi.find()
    const design = salon.designs.find(({ id }) => id === 'magnet')!
    const work = designWork(salon, design)
    expect(work).toMatchObject({ minutes: 130, price: 119000 })
    const withRemoval = workOf(salon, { look: pickOf(work.look!), serviceIds: ['remove'] })!
    expect(withRemoval).toMatchObject({ minutes: 150, price: 129000 })
    const calendar = sampleCalendar(openDays[0])
    for (const choice of [work, withRemoval]) {
      const first = firstOpening(salon, views, calendar, choice)!
      const pick = { work: choice, artist: null }
      expect(first.day).toBe(visitDays(salon, views, calendar, pick).find(({ state }) => state === 'open')!.day)
      expect(visitTimes(salon, views, calendar, pick, first.day)[0]).toEqual({ start: first.start, artist: first.artist })
    }
  })
  it('화면은 하루의 상태를 직접 계산하지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('page/home/hero.tsx')).not.toContain('firstOpening')
    expect(read('_components/look-studio.tsx')).toContain('firstOpening(salon, artists, calendar, work)')
    expect(read('page/reserve/use-draft.ts')).toContain('visitDays(salon, artists, calendar')
    for (const file of ['page/home/hero.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', '_components/look-studio.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴무'/)
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { salon: info, artists: views, questions: asked } = await sampleSalonApi.find()
    const work = designWork(info, info.designs.find(({ length }) => length === 'long') ?? info.designs[0])
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { work, artist: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { work, artist: null }, day) }
    }
    const before = await times()
    const [{ start, artist }] = before.times
    const input = {
      artistId: artist.id, look: pickOf(work.look!), serviceIds: [], day: before.day, start, minutes: work.minutes, price: work.price, name: '김결', phone: '01000000000', memo: '',
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ artistName: artist.name, design: work.look!.design.name, status: 'requested', phone: '010-0000-0000', minutes: work.minutes, price: work.price })
    await expect(sampleBooking.create(input)).rejects.toThrow('해당 시간은 마감')
    // 시술과 정리 시간이 끝나는 시각까지 그 아티스트의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).artists[artist.id].find(({ day }) => day === before.day)!
    const until = start + work.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 시술, 바뀐 시간과 값, 동의하지 않은 신청을 받지 않는다', async () => {
    const works = salon.designs.map((design) => designWork(salon, design))
    const artist = artists.find((item) => works.some((work) => !canDo(item, work)))!
    const [mine, other] = [works.find((work) => canDo(artist, work))!, works.find((work) => !canDo(artist, work))!]
    const input = (work: typeof mine) => ({
      artistId: artist.slug, look: pickOf(work.look!), serviceIds: [], day: addDays('2026-12-24', 3), start: 660, minutes: work.minutes, price: work.price,
      name: '김결', phone: '01000000000', memo: '', answers: {}, agreed: true as const,
    })
    await expect(sampleBooking.create(input(other))).rejects.toThrow('받지 않는 시술')
    await expect(sampleBooking.create({ ...input(mine), minutes: 10 })).rejects.toThrow('시간이나 비용이 변경됐습니다')
    await expect(sampleBooking.create({ ...input(mine), price: 0 })).rejects.toThrow('시간이나 비용이 변경됐습니다')
    await expect(sampleBooking.create({ ...input(mine), agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleSalonApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
