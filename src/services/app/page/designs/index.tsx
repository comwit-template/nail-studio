'use client'

import { useState } from 'react'
import Link from 'next/link'
import { pieceLink } from '@/lib/salon'
import { Chip } from '@/lib/components/ui/chip'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, DesignTile, Title } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'

/** 담당자가 등록한 디자인은 아티스트의 상세 화면으로 연결한다. */
export default function Designs() {
  const view = useSalon((state) => ({ view: state.view.suspend() })).view.data
  const [serviceId, setServiceId] = useState<string | null>(null)
  if (!view) return null
  const { salon } = view
  const groups = salon.services.filter(({ id }) => salon.designs.some((design) => design.serviceId === id))
  const shown = salon.designs.filter((design) => !serviceId || design.serviceId === serviceId)
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-40')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <Title as="h1" en="Designs">네일 디자인</Title>
        <div role="group" aria-label="시술별 필터" className="no-scrollbar -mx-5 flex max-w-[100vw] gap-1.5 overflow-x-auto px-5 md:mx-0 md:px-0">
          {[{ id: null, name: '전체' }, ...groups].map(({ id, name }) => (
            <Chip key={name} variant={serviceId === id ? 'solid' : 'outline'} aria-pressed={serviceId === id} onClick={() => setServiceId(id)} className="h-11 px-5 text-label font-medium">{name}</Chip>
          ))}
        </div>
      </div>
      <Link href="/try" className={cn("mt-4 inline-flex min-h-11 items-center underline underline-offset-4", focusRing)}>손 사진으로 색상 미리보기</Link>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-11 md:mt-16 md:grid-cols-3 md:gap-x-10 md:gap-y-16 lg:grid-cols-4 lg:gap-x-12">
        {shown.map((design, index) => (
          <li key={design.id}>
            <Link href={pieceLink(salon, view.artists, design)} className={cn('block', focusRing)}><DesignTile salon={salon} design={design} eager={index < 4} sizes="(min-width: 1024px) 23vw, (min-width: 768px) 30vw, 46vw" /></Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
