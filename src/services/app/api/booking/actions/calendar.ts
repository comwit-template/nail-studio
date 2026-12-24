'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, salonAction, publicSheets, readSalon, readSheets } from '@/server/salon'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  salonAction(async () => {
    const [salon, artists] = await Promise.all([readSalon(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(salon)
    const sheets = await readSheets(salon, artists.map(({ id }) => id), now.day, until)
    return { now, artists: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
