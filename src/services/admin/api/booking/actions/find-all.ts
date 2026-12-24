'use server'

import { z } from 'zod'
import { bookingStatus } from '@/lib/salon'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { pageRequest, presentBooking, salonAction } from '@/server/salon'
import type { AdminBookingAPI } from '../types'

const filterSchema = z.object({ status: bookingStatus.nullable(), search: z.string().max(40) })

const _findAll: AdminBookingAPI['findAll'] = (filter, pageable) =>
  salonAction(async () => {
    await requireAdmin()
    const { status, search } = filterSchema.parse(filter)
    const page = await bookingRepository.findAll({ status: status ?? undefined, search }, pageRequest.parse(pageable))
    return { ...page, items: page.items.map((row) => ({ ...presentBooking(row), note: row.note })) }
  })

export const findAll = createAction(_findAll)
