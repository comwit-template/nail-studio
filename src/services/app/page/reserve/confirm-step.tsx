'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { lookLabel, servicesLabel, spanLabel, won, type Artist, type Question, type Work } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, questions }: { visit: { work: Work; artist: Artist; day: Day; start: number }; person: Person; questions: Question[] }) {
  const { work, artist, day, start } = visit
  const rows = [
    ...(work.look ? [['디자인', `${work.look.design.name} (${lookLabel(work.look)})`]] : []),
    ['시술', servicesLabel(work.services)],
    ['걸리는 시간', spanLabel(work.minutes)],
    ['아티스트', `${artist.name} ${artist.role}`],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['가격', won(work.price)],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-xl text-body text-pretty text-soft-foreground">매장에서 확인하고 전화나 문자로 확정을 알려 드려요. 가격은 손톱 상태에 따라 달라질 수 있고, 달라지면 시작하기 전에 말씀드려요. 돈은 마친 뒤 매장에서 내요.</p>
      {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 매장에 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
