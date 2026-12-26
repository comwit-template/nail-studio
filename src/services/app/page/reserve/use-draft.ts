'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day } from '@/lib/booking'
import { artistsFor, pickOf, readLook, visitDays, visitTimes, workOf, type Look, type SalonView, type VisitCalendar } from '@/lib/salon'

export const STEPS = ['work', 'time', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { work: '예약 방식', time: '예약 시간', person: '예약자', confirm: '확인' }

type Change = {
  look?: Look | null
  /** 디자인 없이 시술로 고르는 중이면 비어 있어도 남겨 둔다. */
  services?: string[] | null
  artist?: string | null
  day?: Day | null
  at?: number | null
  step?: Step
}

/**
 * 고르는 중인 예약을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ salon, artists }: SalonView, calendar: VisitCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const look = readLook(salon, params)
  const serviceIds = (params.get('services') ?? '').split(',').filter((id) => salon.services.some((service) => service.id === id && (!look || (service.kind === 'add' && id !== salon.extensionId))))
  /** 디자인으로 고르는 중인지, 시술을 직접 고르는 중인지 */
  const by: 'design' | 'service' = !look && params.has('services') ? 'service' : 'design'
  const work = workOf(salon, { look: look && pickOf(look), serviceIds, referenceId: params.get('reference') ?? undefined })
  const able = artistsFor(artists, { work, artist: null })
  /** 미리보기에서 가장 빠른 예약을 선택한 경우. 고른 일을 맡지 않으면 아래의 artist 에서는 빠진다. */
  const asked = artists.find(({ slug }) => slug === params.get('artist')) ?? null
  /** 고른 아티스트. null 이면 누구든 괜찮다. */
  const artist = able.find(({ id }) => id === asked?.id) ?? null
  const unavailable = params.has('artist') && !artist
  const pick = { work, artist }
  const days = calendar ? visitDays(salon, artists, calendar, pick) : null
  const wantedDay = params.get('day')
  const askedDay = wantedDay && isDay(wantedDay) ? (days?.find((item) => item.day === wantedDay) ?? null) : null
  const day = askedDay?.state === 'open' ? askedDay.day : null
  const times = calendar && day ? visitTimes(salon, artists, calendar, pick, day) : []
  const at = params.get('at')
  const time = (work && at && /^\d{2}:\d{2}$/.test(at) && times.find(({ start }) => start === minuteOf(at))) || null

  const wanted = Math.max(0, STEPS.indexOf((params.get('step') ?? (look ? 'time' : 'work')) as Step))
  const reachable = unavailable || !work || !able.length ? 0 : !time ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(wanted, reachable)]

  function go({ at: start, services, look: nextLook, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    if (services !== undefined || nextLook !== undefined || change.artist !== undefined) next.delete('reference')
    const picked = nextLook ? pickOf(nextLook) : null
    const entries = Object.entries({
      ...change,
      ...(nextLook === undefined ? {} : { design: picked?.designId, color: picked?.colorId, shape: picked?.shape, length: picked?.length }),
      ...(services === undefined ? {} : { services: services === null ? null : services.join(',') }),
      ...(start === undefined ? {} : { at: start === null ? null : clock(start) }),
    })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${next}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { unavailable, look, work, by, serviceIds, able, asked, artist, days, askedDay, day, times, time, step, go }
}
export type Draft = ReturnType<typeof useDraft>
