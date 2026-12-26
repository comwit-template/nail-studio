import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, canDo, isConsult, lookLabel, readAnswers, readCode, weekRates, workOf, type Booking, type Artist, type VisitCalendar,
} from '@/lib/salon'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { SalonAPI } from '@/services/app/api/salon'
import { salon, artists as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const artists: Artist[] = items.filter(({ active }) => active).map(({ active: _active, reviews: _reviews, ...artist }) => ({ ...artist, id: artist.slug }))

/** 테스트, 스토리, `pnpm seed:salon` 이 함께 쓰는 견본 내용 */
export const sampleData = { salon, artists: items, questions }

export const sampleSalonApi: SalonAPI = {
  find: async () => structuredClone({ salon, artists, questions }),
}

/** 예약이 차지하는 시간. 시술 뒤에 정리하는 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes + salon.booking.buffer)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, salon.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (artist: Artist, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(salon.hours, rates, day)
      const slots = [...sampleVisits(salon.hours, index, day, windows), ...mine.filter((booking) => booking.artistId === artist.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, artists: Object.fromEntries(artists.map((artist, index) => [artist.id, sheets(artist, index, weekRates(artist.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { artistId, look, serviceIds, referenceId, day, start, minutes, price, answers, agreed: _agreed, ...person } = parsed.data
    const artist = artists.find(({ id }) => id === artistId)
    const work = workOf(salon, { look, serviceIds, referenceId })
    if (!artist || !work || !canDo(artist, work)) throw new Error('지금은 받지 않는 시술이에요. 다시 골라 주세요.')
    if (work.minutes !== minutes || work.price !== price) throw new Error('시술 시간이나 비용이 변경됐습니다. 예약 시간을 다시 선택해 주세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.artists[artistId].find((sheet) => sheet.day === day), start, minutes, salon.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, id: code, code, artistId, artistName: artist.name, day, start, minutes, price,
      ...(isConsult(work) ? { consultation: true, reference: work.reference?.name } : {}),
      design: work.look?.design.name ?? '', look: work.look ? lookLabel(work.look) : '', services: work.services.map(({ name }) => name),
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
