import type { Query } from '@comwit/state'
import type { SalonView } from '@/lib/salon'

export type SalonState = { view: Query<SalonView | null> }
export type SalonActions = { refresh(): Promise<void> }
