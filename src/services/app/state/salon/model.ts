import { model, query } from '@comwit/state'
import type { SalonView } from '@/lib/salon'
import { salonApi } from '../source'
import type { SalonState } from './types'

export const salon = model<SalonState>({
  view: query<SalonView | null>({ initialData: null, queryFn: () => salonApi.find() }),
})
