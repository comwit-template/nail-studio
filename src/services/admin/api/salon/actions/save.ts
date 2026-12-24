'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { salonSchema, questionsSchema } from '@/lib/salon'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, salonAction, readSalon } from '@/server/salon'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminSalonAPI } from '../types'

const _save: AdminSalonAPI['save'] = (content) =>
  salonAction(async () => {
    await requireAdmin()
    const [salon, questions] = [salonSchema.parse(content.salon), questionsSchema.parse(content.questions)]
    assertUploaded(salon)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readSalon(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(salon.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(salon)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
