'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentArtistInput, salonAction } from '@/server/salon'
import type { AdminArtistAPI } from '../types'

const _findAll: AdminArtistAPI['findAll'] = () =>
  salonAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentArtistInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
