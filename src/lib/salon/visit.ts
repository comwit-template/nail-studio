import { dayState, startsOn, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import type { Artist, ArtistInput, Salon, VisitCalendar } from './types'
import { canDo, type Work } from './work'

/** 고른 것. 아티스트를 고르지 않았으면 null 이고 누구든 괜찮다는 뜻이다. */
export type VisitPick = { work: Work | null; artist: Artist | null }
/** 달력 한 칸. away 는 매장은 열지만 고른 일이나 아티스트로는 받을 시각이 없는 날이다. */
export type VisitDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<VisitDay['state'], string> = { open: '가능', full: '마감', closed: '휴무', away: '자리 없음' }

export const artistsFor = (artists: Artist[], { work, artist }: VisitPick): Artist[] =>
  (artist ? [artist] : artists).filter((item) => !work || canDo(item, work))

/** 가장 짧은 시술. 다른 시술에 붙이는 '더하기'는 혼자 받지 않으므로 뺀다. */
const shortest = ({ services }: Salon) => Math.min(...services.filter(({ kind }) => kind !== 'add').map(({ minutes }) => minutes))
const sheetOf = (calendar: VisitCalendar, artist: Artist, day: Day): DaySheet | undefined =>
  calendar.artists[artist.id]?.find((sheet) => sheet.day === day)
const daysOf = (artists: Artist[], calendar: VisitCalendar): Day[] => (calendar.artists[artists[0]?.id] ?? []).map(({ day }) => day)

/**
 * 첫 화면과 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 휴무는 매장 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 일이나 아티스트 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function visitDays(salon: Salon, artists: Artist[], calendar: VisitCalendar, pick: VisitPick = { work: null, artist: null }): VisitDay[] {
  return daysOf(artists, calendar).map((day) => {
    const sheets = artists.flatMap((artist) => sheetOf(calendar, artist, day) ?? [])
    const state = dayState(sheets, shortest(salon), salon.booking, calendar.now)
    const picked = pick.work || pick.artist
    return { day, state: state === 'open' && picked && !visitTimes(salon, artists, calendar, pick, day).length ? 'away' : state }
  })
}

export type VisitTime = { start: Minute; artist: Artist }
/** 그날 고를 수 있는 시각. 걸리는 시간이 통째로 비어 있는 시각만 준다. 누구든 괜찮으면 그 시각에 비어 있는 첫 아티스트를 붙인다. */
export function visitTimes(salon: Salon, artists: Artist[], calendar: VisitCalendar, pick: VisitPick, day: Day): VisitTime[] {
  const minutes = pick.work?.minutes ?? shortest(salon)
  const times = new Map<Minute, Artist>()
  for (const artist of artistsFor(artists, pick)) {
    const sheet = sheetOf(calendar, artist, day)
    if (sheet) for (const start of startsOn(sheet, minutes, salon.booking, calendar.now)) if (!times.has(start)) times.set(start, artist)
  }
  return [...times].map(([start, artist]) => ({ start, artist })).sort((a, b) => a.start - b.start)
}

/** 이 일을 받을 수 있는 가장 빠른 시각. 첫 화면은 일을 고르기 전이라 work 없이 묻는다. */
export function firstOpening(salon: Salon, artists: Artist[], calendar: VisitCalendar, work: Work | null): (VisitTime & { day: Day }) | null {
  for (const day of daysOf(artists, calendar)) {
    const [first] = visitTimes(salon, artists, calendar, { work, artist: null }, day)
    if (first) return { ...first, day }
  }
  return null
}

/** 요일마다 일하는 시간을 표에 넣는 줄로 바꾼다. 값은 시술마다 정하므로 0 으로 둔다. */
export const weekRates = (week: ArtistInput['week']): Rate[] => week.map((hour, day) => ({ ...hour, day: String(day), price: 0 }))

/** 매장이 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Salon): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 600, to: 1200 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
