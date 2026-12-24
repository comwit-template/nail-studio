import { model, query } from '@comwit/state'
import { adminSalon, type SalonContent } from '@/services/admin/api/salon'
import type { AdminSalonState } from './types'

export const salon = model<AdminSalonState>({
  content: query<SalonContent | null>({ initialData: null, queryFn: () => adminSalon.find() }),
  busy: false,
})
