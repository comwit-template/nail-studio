'use server'

import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { recordId, salonAction } from '@/server/salon'
import type { AdminBookingAPI } from '../types'

const _remove: AdminBookingAPI['remove'] = (id) =>
  salonAction(async () => {
    await requireAdmin()
    if (!(await bookingRepository.remove(recordId.parse(id))))
      throw new ActionError('취소했거나 시술을 마친 예약만 지울 수 있어요.')
  })

export const remove = createAction(_remove)
