'use client'

import Link from 'next/link'
import { clockLabel, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { consultationNote, lookOfBooking, spanLabel, won, type Artist, type Booking, type Salon } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { coatOf, container, HandStage, pageTitle, Portrait } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '예약 신청 완료', text: '아직 예약 확정 전입니다. 매장에서 전화나 문자로 확정 여부를 안내합니다.' },
  confirmed: { title: '예약 확정', text: '젤 제거가 필요하면 매장에 미리 알려 주세요.' },
  cancelled: { title: '예약 취소 완료', text: '다른 날짜로 다시 예약할 수 있습니다.' },
  done: { title: '시술 완료', text: '시술 관련 문의는 매장으로 전화해 주세요.' },
}

export function BookingCard({ booking: item, salon, artist }: { booking: Booking; salon: Salon; artist?: Artist }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const look = lookOfBooking(salon, item)
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ...(item.design ? [['디자인', `${item.design} (${item.look})`]] : []),
    ...(item.reference ? [['참고 디자인', item.reference]] : []),
    [item.consultation ? '방문 상담만' : '시술', item.services.join(' + ')],
    ['소요 시간', spanLabel(item.minutes)],
    ['아티스트', item.artistName],
    ['예상 비용', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청사항', item.memo]] : []),
    ...(sampleSite ? [] : [['매장 주소', salon.location.address]]),
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{sampleSite ? (item.status === 'cancelled' ? '저장한 예약 취소 완료' : '저장한 예약 내역') : item.consultation && item.status === 'done' ? '상담 완료' : head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '예약 내용은 이 브라우저에만 저장되며 매장에 전송되지 않습니다.' : item.consultation && item.status === 'confirmed' ? '방문 상담을 확정했습니다.' : item.consultation && item.status === 'done' ? '시술은 별도로 예약해 주세요.' : head.text}</p>
        {item.consultation && live ? <p className="mt-2 text-body">{consultationNote}</p> : null}
        <p className={cn('mt-8 text-[1.5rem] leading-snug font-light tracking-[-0.035em] tabular-nums md:text-[2.5rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}</p>
        <dl className="mt-7 border-t border-foreground">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('flex items-center gap-3 text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{name === '아티스트' ? <Portrait artist={artist} className="w-11" /> : null}{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{sampleSite ? '저장한 예약 취소' : '신청 취소'}</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">예약을 변경하거나 취소하려면 <a href={`tel:${salon.contact.phone}`} className="tabular-nums underline underline-offset-4">{salon.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      {item.consultation ? null : <aside className="self-start">
        {look ? <HandStage hand={salon.hands[0]} coat={coatOf(salon, look)} label={`${item.design}, ${item.look}`} sizes="(min-width: 1024px) 384px, 100vw" className="mx-auto aspect-[1/0.95] w-full max-w-sm [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]" /> : null}
        <h2 className="mt-7 text-title-md font-medium">오시기 전에</h2>
        <dl className="mt-3 border-t border-border">
          {salon.guides.map(({ title, text }) => (
            <div key={title} className="border-b border-border py-4"><dt className="text-body font-medium">{title}</dt><dd className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </aside>}
    </div>
  )
}
