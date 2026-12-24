'use client'

import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { spanLabel, won, workName } from '@/lib/salon'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { work: '시각 고르기', time: '예약자 적기', person: '확인하기', confirm: '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '보내는 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 디자인을 누르면 바로 넘어가므로 그 단계에는 띠가 없다. */
export function NextBar(props: BarProps) {
  const { work, day, time } = props.draft
  if (!work) return null
  const when = day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '날짜를 골라 주세요'
  const [first, second] =
    props.step === 'work'
      ? [workName(work), `${spanLabel(work.minutes)}, ${won(work.price)}`]
      : [when, day && !time ? '시각을 골라 주세요' : [workName(work), time?.artist.name].filter(Boolean).join(', ')]
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 rounded-t-[1.75rem] bg-popover shadow-[0_-8px_30px_rgb(52_34_58/.12)] px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug tabular-nums">
        <span className="block truncate text-label font-medium">{first}</span>
        <span className="block truncate text-label text-muted-foreground">{second}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
