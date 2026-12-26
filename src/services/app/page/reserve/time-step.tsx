'use client'

import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { addOns, DAY_NOTE, consultationNote, isConsult, spanLabel, won, type Salon, type VisitTime } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { oval, pageTitle, Photo, VisitCalendar } from '@/services/app/_components'
import { LookCard } from './look-card'
import type { Draft } from './use-draft'

export function TimeStep({ salon, draft }: { salon: Salon; draft: Draft }) {
  const { look, serviceIds, work, artist, able, days, askedDay, day, times, time, go } = draft
  const who = artist ?? (able.length === 1 ? able[0] : null)
  const photoOf = (id: string | null) => salon.designs.find((design) => design.id === id)?.image
  const extras = addOns(salon).filter(({ id }) => !artist || artist.serviceIds.includes(id))
  const [morning, afternoon] = [times.filter(({ start }) => start < 720), times.filter(({ start }) => start >= 720)]
  return (
    <>
      <h1 className={pageTitle}>{work && isConsult(work) ? '방문 상담 날짜·시간 선택' : '예약 날짜·시간 선택'}</h1>
      {work && isConsult(work) ? (
        <div className="mt-3 text-body text-pretty">
          <p>{consultationNote}</p>
          {work.reference ? <p className="mt-2 text-label">참고 디자인 · {work.reference.name}</p> : null}
        </div>
      ) : null}
      {work ? <p className="mt-2 text-body text-soft-foreground">총 {spanLabel(work.minutes)} · {won(work.price)}</p> : null}
      {look ? (
        <>
          <LookCard artist={artist?.slug} salon={salon} look={look} className="mt-6 lg:hidden" />
          {extras.length ? (
            <div role="group" aria-label="추가 시술" className="mt-6">
              <h2 className="text-label text-muted-foreground">추가 시술</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {extras.map((service) => {
                  const on = serviceIds.includes(service.id)
                  return (
                    <Button key={service.id} type="button" variant="outline" aria-pressed={on} onClick={() => go({ services: on ? serviceIds.filter((id) => id !== service.id) : [...serviceIds, service.id], at: null })} className={cn('min-h-12 flex-wrap gap-2 px-4 text-body whitespace-normal font-normal', on ? 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background' : 'border-border')}>
                      {service.name}<span className="text-label tabular-nums opacity-65">+{service.minutes}분 · +{won(service.price)}</span>
                    </Button>
                  )
                })}
              </div>
            </div>
          ) : null}
        </>
      ) : null}
      {able.length > 1 ? (
        <div role="radiogroup" aria-label="아티스트" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
          {[null, ...able].map((item) => {
            const on = item?.id === artist?.id
            return (
              <Button
                key={item?.id ?? 'any'}
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                onClick={() => go({ artist: item?.slug ?? null, at: null })}
                className={cn('flex h-17 shrink-0 items-center gap-3 rounded-pill border pr-7 text-left', on ? 'border-foreground bg-card' : 'border-border hover:border-input', !(item && photoOf(item.designId)) && 'pl-7')}
              >
                {item && photoOf(item.designId) ? <span className={cn('ml-1.5 w-11', oval)}><Photo image={photoOf(item.designId)!} alt="" sizes="64px" className="aspect-[4/5] w-full" /></span> : null}
                <span>
                  <span className="block text-body font-medium">{item?.name ?? '담당자 미지정'}</span>
                  <span className="block text-caption font-normal text-muted-foreground">{item?.role ?? '전체 예약 가능 시간'}</span>
                </span>
              </Button>
            )
          })}
        </div>
      ) : null}
      {who?.line ? <p className="mt-3 text-label text-soft-foreground">{who.name} {who.role} · {who.line}</p> : null}
      <div className="mt-9 grid gap-10 xl:grid-cols-[1.25fr_1fr] xl:gap-12">
        {days ? <VisitCalendar key={look?.design.id ?? serviceIds.join()} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <h2 className="flex h-11 items-center text-title-md font-medium">{dayLabel(day)}</h2>
              <Times name="오전" times={morning} picked={time} onPick={(start) => go({ at: start })} />
              <Times name="오후" times={afternoon} picked={time} onPick={(start) => go({ at: start })} />
            </>
          ) : (
            askedDay ? <p className="text-body text-muted-foreground xl:pt-3">
              {`${dayLabel(askedDay.day)} ${askedDay.state === 'away' ? '선택한 시술이나 담당자로 예약할 수 없습니다' : DAY_NOTE[askedDay.state]}. 다른 날짜를 선택해 주세요.`}
            </p> : null
          )}
        </div>
      </div>
    </>
  )
}

function Times({ name, times, picked, onPick }: { name: string; times: VisitTime[]; picked: VisitTime | null; onPick(start: number): void }) {
  if (!times.length) return null
  return (
    <section className="mt-3">
      <h3 className="text-label text-muted-foreground">{name}</h3>
      <ul className="mt-2 mb-6 grid grid-cols-4 gap-2 xl:grid-cols-3">
        {times.map(({ start }) => {
          const on = picked?.start === start
          return (
            <li key={start}>
              <Button type="button" variant="outline" aria-pressed={on} onClick={() => onPick(start)} className={cn('h-12 w-full px-0 text-body font-normal tabular-nums', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-border')}>
                {clock(start)}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
