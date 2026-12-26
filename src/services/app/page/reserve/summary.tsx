'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { servicesLabel, spanLabel, won, type Salon } from '@/lib/salon'
import { LookCard } from './look-card'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 손끝에 올린 모습, 아티스트, 시각을 차례로 채운다. */
export function Summary({ salon, ...props }: BarProps & { salon: Salon }) {
  const { work, artist, day, time } = props.draft
  if (!work) return null
  const who = time?.artist ?? artist ?? (props.draft.able.length === 1 ? props.draft.able[0] : null)
  return (
    <aside aria-label="예약 요약" className="hidden self-start rounded-card bg-secondary p-6 lg:sticky lg:top-24 lg:block">
      {work.look ? <LookCard artist={artist?.slug} salon={salon} look={work.look} /> : <p className="text-title-lg font-normal tracking-[-0.03em] text-balance">{servicesLabel(work.services)}</p>}
      <dl className="mt-5 border-t border-foreground text-body">
        {[
          ...(work.reference ? [['참고 디자인', work.reference.name]] : []),
          ...(work.look ? [['시술', servicesLabel(work.services)]] : []),
          ['소요 시간', spanLabel(work.minutes)],
          ['아티스트', who ? who.name : '미지정'],
          ['예약 일시', day ? `${dayLabel(day)}${time ? ` ${clockLabel(time.start)}` : ''}` : '–'],
          ['예상 비용', won(work.price)],
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-b border-border-strong/50 py-3"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="text-right tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
