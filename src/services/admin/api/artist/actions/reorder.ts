'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, salonAction } from '@/server/salon'
import type { AdminArtistAPI } from '../types'

const _reorder: AdminArtistAPI['reorder'] = (ids) =>
  salonAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
