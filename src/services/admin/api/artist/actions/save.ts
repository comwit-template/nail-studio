'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { artistSchema } from '@/lib/salon'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, salonAction, readSalon, recordId, toResource } from '@/server/salon'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminArtistAPI } from '../types'

const _save: AdminArtistAPI['save'] = (id, artist) =>
  salonAction(async () => {
    await requireAdmin()
    const parsed = artistSchema.parse(artist)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const artistId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), artistId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 아티스트예요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readSalon()
      const before = (await resourceRepository.findRates([artistId])).get(artistId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(artistId, input, rates))) throw new ActionError('아티스트를 찾지 못했어요.')
  })

export const save = createAction(_save)
