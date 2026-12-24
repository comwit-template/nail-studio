import type { Query } from '@comwit/state'
import type { ArtistInput } from '@/lib/salon'
import type { AdminArtist } from '@/services/admin/api/artist'

export type { AdminArtist } from '@/services/admin/api/artist'
export type AdminArtistState = { artists: Query<AdminArtist[]>; busy: boolean }
export type AdminArtistActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, artist: ArtistInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
