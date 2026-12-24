import 'server-only'
import { eq } from 'drizzle-orm'
import type { Salon } from '@/lib/salon'
import { getDb } from '@/server/db'
import { siteSettings } from '@/server/db/schema'
import { uuid } from './id'

const SLUG = 'salon'

/** 저장된 매장 정보 JSON. 아직 없으면 null. */
export async function find(): Promise<string | null> {
  const db = await getDb()
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.slug, SLUG))
  return row?.content ?? null
}

export async function save(salon: Salon): Promise<void> {
  const db = await getDb()
  const now = new Date()
  const content = JSON.stringify(salon)
  await db
    .insert(siteSettings)
    .values({ id: uuid(), slug: SLUG, content, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({ target: siteSettings.slug, set: { content, updatedAt: now } })
}
