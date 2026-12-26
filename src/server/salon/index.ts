import 'server-only'
import { z } from 'zod'
import {
  bookableUntil, dayOf, daysFrom, isDay, joinSlots, kstNow, momentOf, timeOf, workSpans, type Day, type DaySheet, type Minute, type Now, type Rate,
} from '@/lib/booking'
import { anonymousReview, isConsult, bookingName, lookLabel, salonSchema, weekRates, type Booking, type Artist, type ArtistInput, type Salon, type Work } from '@/lib/salon'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { bookingRepository, resourceRepository, siteRepository, slotRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'
import type { ResourceInput, ResourceRow } from '@/server/repository/resource'

type ArtistContent = Pick<ArtistInput, 'role' | 'line' | 'designId' | 'serviceIds' | 'portfolioIds' | 'reviews' | 'portrait'>
/** 예약에 남기는 내역. 이름, 시간, 값은 나중에 바뀌어도 예약한 때의 것을 보여 준다. 디자인과 모습 줄에는 값이 없다. */
type VisitLine = { kind: 'design' | 'look' | 'service' | 'consult' | 'reference'; label: string; amount: number; minutes: number }

export async function readSalon(): Promise<Salon> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('매장 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return salonSchema.parse(JSON.parse(content))
}

const REST = { open: false, opensAt: 600, closesAt: 1140 }
export const presentArtistInput = (row: ResourceRow, rates: Rate[]): ArtistInput => ({
  ...(JSON.parse(row.content) as ArtistContent),
  name: row.name,
  active: row.active,
  week: Array.from({ length: 7 }, (_, day) => {
    const rate = rates.find((item) => item.day === String(day))
    return rate ? { open: rate.open, opensAt: rate.opensAt, closesAt: rate.closesAt } : REST
  }),
})

/** 예약 완료 여부와 담당자를 저장 시점과 공개 시점에 각각 확인한다. */
export async function completedTreatments(codes: string[]) {
  const now = kstNow()
  const eligible = new Map<string, string>()
  for (let start = 0; start < codes.length; start += 80) {
    const visits = await bookingRepository.reviewVisits(codes.slice(start, start + 80))
    for (const visit of visits) {
      if (visit.status === 'done' && visit.endsAt <= momentOf(now.day, now.minute) && !readLines(visit.lines).consultation)
        eligible.set(visit.code, visit.resourceId)
    }
  }
  return eligible
}

export async function publicArtists(rows: ResourceRow[], rates: Map<string, Rate[]>): Promise<Artist[]> {
  const artists = rows.map((row) => ({ ...presentArtistInput(row, rates.get(row.id) ?? []), id: row.id, slug: row.slug }))
  const verified = await completedTreatments(artists.flatMap(({ reviews }) => reviews?.map(({ bookingCode }) => bookingCode).filter(Boolean) ?? []))
  return artists.map(({ active: _active, reviews, ...artist }) => ({
    ...artist,
    reviews: reviews?.flatMap(({ approved, body, bookingCode }) =>
      approved === true && verified.get(bookingCode) === artist.id && anonymousReview(body) && !body.toUpperCase().includes(bookingCode.replace('-', '')) && !body.toUpperCase().includes(bookingCode) ? [{ body }] : []),
  }))
}

/** 화면의 아티스트를 자원 한 줄로 바꾼다. 아티스트는 시간 단위 자원이고 한 번에 한 분만 본다. */
export function toResource(artist: ArtistInput): { input: ResourceInput; rates: Rate[] } {
  const { name, active, week, ...content } = artist
  return {
    rates: weekRates(week),
    input: { name, active, unit: 'time', basePeople: 1, maxPeople: 1, extraPrice: 0, minLength: 10, maxLength: 600, content: JSON.stringify(content satisfies ArtistContent) },
  }
}

export type SheetDetail = DaySheet & {
  /** 막은 시간. id 로 다시 연다. */
  blocks: { id: string; from: Minute; to: Minute; reason: string }[]
  visits: { id: string; from: Minute; to: Minute; name: string; status: string; work: string }[]
}

/** 아티스트마다의 하루를 읽는다. 예약한 사람이 들어 있으므로 손님 화면에는 `publicSheets` 를 거쳐 내보낸다. */
export async function readSheets(salon: Salon, resourceIds: string[], from: Day, to: Day): Promise<Map<string, SheetDetail[]>> {
  const days = daysFrom(from, to)
  const [rates, taken] = await Promise.all([
    resourceRepository.findRates(resourceIds, days),
    slotRepository.findTaken(resourceIds, from, to),
  ])
  return new Map(
    resourceIds.map((id) => {
      const mine = Map.groupBy(taken.filter((row) => row.resourceId === id), (row) => dayOf(row.slot))
      return [
        id,
        days.map((day) => {
          const rows = mine.get(day) ?? []
          const spans = (key: 'bookingId' | 'blockId') => [...Map.groupBy(rows.filter((row) => row[key]), (row) => row[key]!)]
          const ends = (list: typeof rows) => {
            const minutes = list.map(({ slot }) => timeOf(slot))
            return { from: Math.min(...minutes), to: Math.max(...minutes) + 10 }
          }
          return {
            day,
            windows: workSpans(salon.hours, rates.get(id) ?? [], day),
            busy: joinSlots(rows.map(({ slot }) => timeOf(slot))),
            blocks: spans('blockId').map(([blockId, list]) => ({ id: blockId, ...ends(list), reason: list[0].reason ?? '' })),
            visits: spans('bookingId').map(([bookingId, list]) => {
              const { name, status, lines } = list[0].booking!
              return { id: bookingId, ...ends(list), name, status, work: bookingName(readLines(lines)) }
            }),
          }
        }),
      ]
    }),
  )
}

export const publicSheets = (sheets: SheetDetail[]): DaySheet[] => sheets.map(({ day, windows, busy }) => ({ day, windows, busy }))

/** 예약을 받는 기간. 오늘부터 정해 둔 달까지. */
export function bookableRange(salon: Salon): { now: Now; until: Day } {
  const now = kstNow()
  return { now, until: bookableUntil(now.day, salon.booking.months) }
}

export const visitLines = (work: Work): string => {
  const { look, services, reference } = work
  return JSON.stringify([
    ...(reference ? [{ kind: 'reference', label: reference.name, amount: 0, minutes: 0 } as const] : []),
    ...(look ? ([{ kind: 'design', label: look.design.name, amount: 0, minutes: 0 }, { kind: 'look', label: lookLabel(look), amount: 0, minutes: 0 }] as const) : []),
    ...services.map((service) => ({ kind: isConsult(work) ? 'consult' : 'service', label: service.name, amount: service.price, minutes: service.minutes }) as const),
  ] satisfies VisitLine[])
}

function readLines(json: string) {
  const lines = JSON.parse(json) as VisitLine[]
  const labels = (kind: VisitLine['kind']) => lines.filter((line) => line.kind === kind).map(({ label }) => label)
  return {
    design: labels('design')[0] ?? '',
    look: labels('look')[0] ?? '',
    ...(labels('consult').length ? { consultation: true, reference: labels('reference')[0] } : {}),
    services: [...labels('service'), ...labels('consult')],
    minutes: lines.reduce((sum, { minutes }) => sum + minutes, 0),
  }
}

export function presentBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    code: row.code,
    artistId: row.resourceId,
    artistName: row.resourceName,
    ...readLines(row.lines),
    price: row.total,
    day: dayOf(row.startsAt),
    start: timeOf(row.startsAt),
    name: row.name,
    phone: row.phone,
    memo: row.memo,
    answers: JSON.parse(row.answers) as Booking['answers'],
    status: row.status,
    createdLabel: kstDateTime(row.createdAt).slice(0, -3),
  }
}

/** 관리자가 한 번에 고칠 수 있는 날짜 묶음 */
export const dayList = z.array(z.string().refine(isDay)).min(1, '날짜를 골라 주세요.').max(31, '한 번에 31일까지 고칠 수 있어요.')

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function salonAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[salon]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
