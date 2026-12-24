import type { Query } from '@comwit/state'
import type { SalonContent } from '@/services/admin/api/salon'

export type { EditedQuestion, SalonContent } from '@/services/admin/api/salon'
export type AdminSalonState = { content: Query<SalonContent | null>; busy: boolean }
export type AdminSalonActions = { save(content: SalonContent): Promise<void> }
