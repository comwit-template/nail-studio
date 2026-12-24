import { model, query } from '@comwit/state'
import { adminArtist, type AdminArtist } from '@/services/admin/api/artist'
import type { AdminArtistState } from './types'

export const artist = model<AdminArtistState>({
  artists: query<AdminArtist[]>({ initialData: [], queryFn: () => adminArtist.findAll() }),
  busy: false,
})
