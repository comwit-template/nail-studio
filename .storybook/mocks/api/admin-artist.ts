import { fn } from 'storybook/test'
import type { AdminArtistAPI } from '../../../src/services/admin/api/artist'
import { data } from './admin-data'

export const adminArtist = {
  findAll: fn<AdminArtistAPI['findAll']>(async () => structuredClone(data.artists)),
  save: fn<AdminArtistAPI['save']>(async (id, artist) => {
    if (id) data.artists = data.artists.map((item) => (item.id === id ? { ...artist, id } : item))
    else data.artists.push({ ...artist, id: `artist-${data.artists.length}` })
  }),
  reorder: fn<AdminArtistAPI['reorder']>(async (ids) => {
    data.artists.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminArtistAPI
