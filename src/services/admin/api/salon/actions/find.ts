'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readSalon, salonAction } from '@/server/salon'
import type { AdminSalonAPI } from '../types'

const _find: AdminSalonAPI['find'] = () =>
  salonAction(async () => {
    await requireAdmin()
    const [salon, questions] = await Promise.all([readSalon(), questionRepository.findAll()])
    return { salon, questions }
  })

export const find = createAction(_find)
