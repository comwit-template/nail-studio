'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { artistSchema } from '@/lib/salon'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, completedTreatments, salonAction, readSalon, recordId, toResource } from '@/server/salon'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminArtistAPI } from '../types'

const _save: AdminArtistAPI['save'] = (id, artist) =>
  salonAction(async () => {
    await requireAdmin()
    const parsed = artistSchema.parse(artist)
    assertUploaded(parsed)
    if (parsed.reviews?.length) {
      const codes = parsed.reviews.map(({ bookingCode }) => bookingCode)
      if (new Set(codes).size !== codes.length) throw new ActionError('예약 한 건에 후기는 한 번만 등록할 수 있습니다.')
      const verified = await completedTreatments(codes)
      if (!id || codes.some((code) => verified.get(code) !== id))
        throw new ActionError('이 아티스트가 시술을 마친 예약번호를 확인해 주세요. 상담만 받은 예약은 제외합니다.')
    }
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
