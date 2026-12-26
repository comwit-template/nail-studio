'use client'

import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { sampleSite } from '@/lib/site-mode'
import { Button } from '@/lib/components/ui/button'
import { spanLabel, won, workName } from '@/lib/salon'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { work: '날짜·시간 선택', time: '예약자 정보 입력', person: '예약 내용 확인', confirm: sampleSite ? '이 브라우저에 저장' : '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="min-h-13 w-full px-2 text-body whitespace-normal max-sm:text-label font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 디자인을 누르면 바로 넘어가므로 그 단계에는 띠가 없다. */
export function NextBar(props: BarProps) {
  const { work, day, time } = props.draft
  if (!work) return null
  const when = day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '날짜 선택'
  const [first, second] =
    props.step === 'work'
      ? [workName(work), `${spanLabel(work.minutes)}, ${won(work.price)}`]
      : [when, `${spanLabel(work.minutes)} · ${won(work.price)}`]
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-2 rounded-t-[1.75rem] bg-popover shadow-[0_-8px_30px_rgb(52_34_58/.12)] px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug tabular-nums">
        <span className="block truncate text-label font-medium">{first}</span>
        <span className="block text-label text-muted-foreground">{second}</span>
      </p>
      <div className="w-[43%] max-w-44 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
