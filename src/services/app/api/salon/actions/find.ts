'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentArtist, readSalon, salonAction } from '@/server/salon'
import type { SalonAPI } from '../types'

const _find: SalonAPI['find'] = () =>
  salonAction(async () => {
    const [salon, rows, questions] = await Promise.all([
      readSalon(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { salon, artists: rows.map((row) => presentArtist(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
