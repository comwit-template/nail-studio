import 'server-only'
import { and, asc, count, desc, eq, exists, gte, inArray, like, or } from 'drizzle-orm'
import { slotsOf, type BookingUnit } from '@/lib/booking'
import type { BookingStatus } from '@/lib/salon'
import { getDb } from '@/server/db'
import { bookings, resources, resourceSlots } from '@/server/db/schema'
import { uuid } from './id'
import { contains, toPage } from './page'
import { isTaken } from './slot'
import type { Pageable, PageRequest } from './types'

type Row = typeof bookings.$inferSelect
export type BookingRow = Row & { resourceName: string }
export type NewBooking = Omit<Row, 'id' | 'status' | 'note' | 'consentedAt' | 'createdAt' | 'updatedAt'>

const withName = { booking: bookings, resourceName: resources.name }
const flat = ({ booking, resourceName }: { booking: Row; resourceName: string }): BookingRow => ({ ...booking, resourceName })

/**
 * 예약과 그 칸을 한 묶음으로 저장한다. 칸이 하나라도 이미 찼으면 전부 되돌리고 null 을 준다.
 * 먼저 비었는지 보고 넣는 방식은 두 요청이 동시에 오면 둘 다 통과하므로 쓰지 않는다.
 */
export async function create(unit: BookingUnit, input: NewBooking): Promise<string | null> {
  const db = await getDb()
  const now = new Date()
  const id = uuid()
  const slots = slotsOf(unit, input.startsAt, input.endsAt)
  try {
    await db.batch([
      db.insert(bookings).values({ ...input, id, status: 'requested', consentedAt: now, createdAt: now, updatedAt: now }),
      db.insert(resourceSlots).values(slots.map((slot) => ({ resourceId: input.resourceId, slot, bookingId: id }))),
    ])
    return id
  } catch (error) {
    if (await isTaken(input.resourceId, slots)) return null
    throw error
  }
}

export async function findById(id: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db
    .select(withName)
    .from(bookings)
    .innerJoin(resources, eq(resources.id, bookings.resourceId))
    .where(eq(bookings.id, id))
  return row ? flat(row) : null
}

// bookings_code_uq로 한 번에 조회한다. 고객 이름과 전화번호를 가져오지 않는다.
export async function reviewVisits(codes: string[]) {
  if (!codes.length) return []
  const db = await getDb()
  const { code, resourceId, status, lines, endsAt } = bookings
  return db.select({ code, resourceId, status, lines, endsAt }).from(bookings).where(inArray(code, codes))
}

export async function findByCode(code: string, phone: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db
    .select(withName)
    .from(bookings)
    .innerJoin(resources, eq(resources.id, bookings.resourceId))
    .where(and(eq(bookings.code, code), eq(bookings.phone, phone)))
  return row ? flat(row) : null
}

export async function findAll(
  filter: { status?: BookingStatus; search?: string },
  { page, limit }: PageRequest,
): Promise<Pageable<BookingRow>> {
  const db = await getDb()
  const word = contains(filter.search)
  const where = and(
    filter.status ? eq(bookings.status, filter.status) : undefined,
    word ? or(like(bookings.name, word), like(bookings.phone, word), like(bookings.code, word.toUpperCase())) : undefined,
  )
  // 신청과 확정은 곧 오실 분부터, 나머지는 최근 것부터 본다.
  const order = filter.status === 'requested' || filter.status === 'confirmed' ? asc : desc
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(withName)
      .from(bookings)
      .innerJoin(resources, eq(resources.id, bookings.resourceId))
      .where(where)
      .orderBy(order(bookings.startsAt), order(bookings.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ total: count() }).from(bookings).where(where),
  ])
  return toPage(rows.map(flat), total, { page, limit })
}

export async function countByStatus(): Promise<Record<BookingStatus, number>> {
  const db = await getDb()
  const rows = await db.select({ status: bookings.status, total: count() }).from(bookings).groupBy(bookings.status)
  return {
    requested: 0,
    confirmed: 0,
    cancelled: 0,
    done: 0,
    ...Object.fromEntries(rows.map(({ status, total }) => [status, total])),
  }
}

/** 장난 신청을 막을 때 센다. phone 이 없으면 전체를 센다. */
export async function countSince(since: Date, phone?: string): Promise<number> {
  const db = await getDb()
  const [{ total }] = await db
    .select({ total: count() })
    .from(bookings)
    .where(and(gte(bookings.createdAt, since), phone ? eq(bookings.phone, phone) : undefined))
  return total
}

/**
 * from 상태일 때만 to 로 바꾼다. 그 사이 다른 사람이 바꿨으면 false.
 * 취소하면 칸을 비우고, 취소한 예약을 되살리면 칸을 다시 잡는다. 이미 찬 칸이면 'taken'.
 */
export async function setStatus(
  row: Row,
  unit: BookingUnit,
  to: BookingStatus,
): Promise<boolean | 'taken'> {
  const db = await getDb()
  const same = and(eq(bookings.id, row.id), eq(bookings.status, row.status))
  const change = db.update(bookings).set({ status: to, updatedAt: new Date() }).where(same)
  const changed = change.returning({ id: bookings.id })

  if (to === 'cancelled') {
    const nowCancelled = db
      .select({ id: bookings.id })
      .from(bookings)
      .where(and(eq(bookings.id, row.id), eq(bookings.status, 'cancelled')))
    const [rows] = await db.batch([
      changed,
      db.delete(resourceSlots).where(and(eq(resourceSlots.bookingId, row.id), exists(nowCancelled))),
    ])
    return rows.length > 0
  }
  if (row.status === 'cancelled') {
    const slots = slotsOf(unit, row.startsAt, row.endsAt)
    try {
      const [, rows] = await db.batch([
        db.insert(resourceSlots).values(slots.map((slot) => ({ resourceId: row.resourceId, slot, bookingId: row.id }))),
        changed,
      ])
      return rows.length > 0
    } catch (error) {
      if (await isTaken(row.resourceId, slots)) return 'taken'
      throw error
    }
  }
  return (await changed).length > 0
}

export async function setNote(id: string, note: string): Promise<void> {
  const db = await getDb()
  await db.update(bookings).set({ note, updatedAt: new Date() }).where(eq(bookings.id, id))
}

/** 개인정보라 표시만 숨기지 않고 줄을 지운다. 아직 살아 있는 예약은 지우지 않는다. */
export async function remove(id: string): Promise<boolean> {
  const db = await getDb()
  const finished = and(eq(bookings.id, id), inArray(bookings.status, ['cancelled', 'done']))
  const target = db.select({ id: bookings.id }).from(bookings).where(finished)
  const [, rows] = await db.batch([
    // 이용을 마친 예약은 칸을 잡고 있으므로 먼저 비운다.
    db.delete(resourceSlots).where(inArray(resourceSlots.bookingId, target)),
    db.delete(bookings).where(finished).returning({ id: bookings.id }),
  ])
  return rows.length > 0
}

/** 아직 오지 않은 예약이 있는 날. 아티스트를 숨기거나 쉬는 날을 정하기 전에 본다. */
export async function upcomingDays(today: string, resourceId?: string): Promise<string[]> {
  const db = await getDb()
  const rows = await db
    .select({ startsAt: bookings.startsAt })
    .from(bookings)
    .where(
      and(
        gte(bookings.startsAt, today),
        inArray(bookings.status, ['requested', 'confirmed']),
        resourceId ? eq(bookings.resourceId, resourceId) : undefined,
      ),
    )
  return [...new Set(rows.map(({ startsAt }) => startsAt.slice(0, 10)))].sort()
}
