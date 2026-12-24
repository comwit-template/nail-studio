'use client'

import Link from 'next/link'
import { clockLabel, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { lookOfBooking, spanLabel, won, type Booking, type Salon } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { coatOf, container, HandStage, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '매장에서 확인하고 있어요. 확정하면 적어 주신 번호로 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '젤이 올려져 있으면 미리 알려 주세요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '시술을 마쳤어요', text: '마음에 걸리는 곳이 있으면 전화로 알려 주세요.' },
}

export function BookingCard({ booking: item, salon }: { booking: Booking; salon: Salon }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const look = lookOfBooking(salon, item)
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ...(item.design ? [['디자인', `${item.design} (${item.look})`]] : []),
    ['시술', item.services.join(' + ')],
    ['걸리는 시간', spanLabel(item.minutes)],
    ['아티스트', item.artistName],
    ['가격', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', salon.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        <p className={cn('mt-8 text-[1.5rem] leading-snug font-light tracking-[-0.035em] tabular-nums md:text-[2.5rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}</p>
        {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
        <dl className="mt-7 border-t border-foreground">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${salon.contact.phone}`} className="tabular-nums underline underline-offset-4">{salon.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {look ? <HandStage hand={salon.hands[0]} coat={coatOf(salon, look)} label={`${item.design}, ${item.look}`} sizes="(min-width: 1024px) 384px, 100vw" className="mx-auto aspect-[1/0.95] w-full max-w-sm [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]" /> : null}
        <h2 className="mt-7 text-title-md font-medium">오시기 전에</h2>
        <dl className="mt-3 border-t border-border">
          {salon.guides.map(({ title, text }) => (
            <div key={title} className="border-b border-border py-4"><dt className="text-body font-medium">{title}</dt><dd className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </aside>
    </div>
  )
}
