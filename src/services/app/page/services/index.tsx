'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { servicesLabel, spanLabel, won, workOf } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, Photo, ServicePicker, Title } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'

/** 줄을 누르면 시간과 값을 더해 준다. 그대로 예약으로 넘어간다. */
export default function Services() {
  const view = useSalon((state) => ({ view: state.view.suspend() })).view.data
  const [ids, setIds] = useState<string[]>([])
  if (!view) return null
  const { salon } = view
  const work = workOf(salon, { look: null, serviceIds: ids })
  const href = `/reserve?services=${ids.join(',')}&step=time`
  return (
    <div>
      <div className="relative overflow-hidden lg:-mt-18">
        <Photo image={salon.priceImage} alt="" eager sizes="(min-width: 768px) 100vw, 140vw" className="aspect-[1.15/1] w-full bg-transparent object-[88%_50%] mix-blend-multiply md:aspect-[5/2] md:object-[50%_45%]" />
        <Title as="h1" en="Price" className={cn(container, 'max-md:pt-6 md:absolute md:inset-x-0 md:bottom-0 md:pb-12')}>시술과 가격</Title>
      </div>
      <div className={cn(container, 'grid gap-10 pt-10 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_20rem] lg:gap-24')}>
        <div>
          <p className="mb-5 text-body text-pretty text-soft-foreground lg:hidden">시술을 선택하면 총 소요 시간과 비용, 예약 가능한 시간대를 확인할 수 있습니다.</p>
          <ServicePicker salon={salon} value={ids} onChange={setIds} />
          {ids.length && !work ? <p role="status" className="mt-3 text-body lg:hidden">추가 시술은 기본 시술과 함께 선택해 주세요.</p> : null}
        </div>
        <aside aria-label="고른 시술" aria-live="polite" className="hidden self-start lg:sticky lg:top-28 lg:block">
          {work ? (
            <>
              <h2 className="text-title-lg font-normal tracking-[-0.03em] text-balance">{servicesLabel(work.services)}</h2>
              <dl className="mt-4 border-t border-foreground text-body tabular-nums">
                {[['총 소요 시간', spanLabel(work.minutes)], ['예상 비용', won(work.price)]].map(([name, value]) => (
                  <div key={name} className="flex justify-between border-b border-border py-3"><dt className="text-muted-foreground">{name}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <Button asChild className="mt-6 h-13 w-full text-body font-medium"><Link href={href}>날짜·시간 선택</Link></Button>
            </>
          ) : (
            <p className="border-t border-foreground pt-4 text-body text-pretty text-soft-foreground">{ids.length ? '추가 시술은 기본 시술과 함께 선택해 주세요.' : '시술을 선택하면 총 소요 시간과 비용, 예약 가능한 시간대를 확인할 수 있습니다.'}</p>
          )}
        </aside>
      </div>
      {work ? (
        <div className="sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-sticky mx-3 flex items-center gap-2 rounded-[2rem] bg-foreground py-2 pr-2 pl-5 text-background md:bottom-4 lg:hidden">
          <p className="min-w-0 flex-1 leading-snug tabular-nums">
            <span className="block truncate text-label font-medium">{servicesLabel(work.services)}</span>
            <span className="block text-label opacity-90">{spanLabel(work.minutes)}, {won(work.price)}</span>
          </p>
          <Button asChild className="min-h-12 shrink-0 px-3 text-label font-medium"><Link href={href}>날짜·시간 선택</Link></Button>
        </div>
      ) : null}
    </div>
  )
}
