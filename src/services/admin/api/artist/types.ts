import type { ArtistInput } from '@/lib/salon'

export type AdminArtist = ArtistInput & { id: string }

export interface AdminArtistAPI {
  /** 숨긴 아티스트까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminArtist[]>
  /** id 가 null 이면 새 아티스트를 맨 뒤에 만든다. */
  save: (id: string | null, artist: ArtistInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
