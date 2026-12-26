'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { isConsult, consultationNote, lookLabel, servicesLabel, spanLabel, won, type Artist, type Question, type Work } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, Portrait } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, questions }: { visit: { work: Work; artist: Artist; day: Day; start: number }; person: Person; questions: Question[] }) {
  const { work, artist, day, start } = visit
  const rows = [
    ...(work.look ? [['디자인', `${work.look.design.name} (${lookLabel(work.look)})`]] : []),
    ...(work.reference ? [['참고 디자인', work.reference.name]] : []),
    [isConsult(work) ? '방문 상담만' : '시술', servicesLabel(work.services)],
    ['소요 시간', spanLabel(work.minutes)],
    ['아티스트', `${artist.name} ${artist.role}`],
    ['예약 일시', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예상 비용', won(work.price)],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>예약 내용 확인</h1>
      {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">예약 내용은 이 브라우저에만 저장되며 매장에 전송되지 않습니다.</p> : <p className="mt-3 max-w-xl text-body text-pretty text-soft-foreground">매장에서 전화나 문자로 예약 확정 여부를 안내합니다. 확정 전에는 예약 확인 화면에서 신청을 취소할 수 있습니다. 확정 후 변경이나 취소는 매장으로 전화해 주세요.</p>}
      <p className="mt-6 max-w-xl text-body text-pretty text-soft-foreground">{isConsult(work) ? consultationNote : '손톱 상태에 따라 비용이 달라지면 시술 전에 안내합니다. 결제는 시술 후 매장에서 받습니다.'}</p>
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="flex items-center gap-3 text-body whitespace-pre-line tabular-nums">{name === '아티스트' ? <Portrait artist={artist} className="w-11" /> : null}{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
