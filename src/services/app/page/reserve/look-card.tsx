'use client'

import Link from 'next/link'
import { lookLabel, lookQuery, type Look, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { coatOf, HandStage, textLink } from '@/services/app/_components'

/** 예약에 담은 손끝. 손톱만 크게 보이게 손 사진의 위쪽을 잘라 보여 준다. */
export function LookCard({ salon, look, artist, className }: { salon: Salon; look: Look; artist?: string; className?: string }) {
  return (
    <div className={cn('flex items-center gap-5', className)}>
      <div className="w-32 shrink-0 overflow-hidden rounded-[50%] bg-card md:w-36">
        <HandStage hand={salon.hands[0]} coat={coatOf(salon, look)} label={`${look.design.name}, ${lookLabel(look)}`} sizes="320px" className="ml-[-15%] aspect-[1.2/1] w-[152%]" />
      </div>
      <p className="min-w-0">
        <span className="block text-title-md font-normal">{look.design.name}</span>
        <span className="mt-0.5 block text-label text-soft-foreground">{lookLabel(look)}</span>
        <Link href={`/try?${lookQuery(look)}${artist ? `&artist=${artist}` : ''}`} className={cn(textLink, '-mb-2')}>디자인 변경</Link>
      </p>
    </div>
  )
}
