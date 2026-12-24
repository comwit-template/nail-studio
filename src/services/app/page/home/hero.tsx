'use client'

import Link from 'next/link'
import { clock, clockLabel } from '@/lib/booking'
import { focusRing } from '@/lib/interaction'
import { firstOpening, type Artist, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, dayWord, Picture, useVisits } from '@/services/app/_components'
import { widthOf } from './word'

/**
 * 우윳빛 종이에 난 타원에서 손이 나오고, 이름이 타원 양쪽으로 갈라져 화면 너비를 채운다.
 * 사진의 바탕은 흰색이라 multiply 로 겹치면 화면의 우윳빛과 이어진다. 크기는 globals.css 의 .hero 에서 정한다.
 */
export function Hero({ salon, artists }: { salon: Salon; artists: Artist[] }) {
  const { name, split, koreanName } = salon
  const [left, right] = [name.slice(0, split), name.slice(split)]
  return (
    <section className="hero relative -mt-15 overflow-hidden md:-mt-18" style={{ '--left': widthOf(left), '--right': widthOf(right) } as React.CSSProperties}>
      <h1 className="sr-only">{name} {koreanName}</h1>
      <div className="hero-photo aperture mix-blend-multiply"><Picture image={salon.hero.image} mobileImage={salon.hero.mobileImage} alt="타원 밖으로 손끝을 내민 체리색 손톱의 손" eager media="(min-width: 768px) and (min-aspect-ratio: 1)" className="size-full bg-transparent" /></div>
      <p aria-hidden="true" lang="en" className="hero-left font-serif"><span className="part-left block">{left}</span></p>
      <p aria-hidden="true" lang="en" className="hero-right font-serif"><span className="part-right block">{right}</span></p>
      <div className={cn(container, 'hero-foot appear')}>
        <div>
          <p className="text-[1.125rem] leading-[1.5] font-light tracking-[-0.025em] max-md:max-w-[8.5rem] md:text-balance md:max-w-72 md:text-[1.375rem]">{salon.hero.text}</p>
          <a href="#try" className={cn('mt-4 inline-flex h-12 items-center rounded-pill bg-foreground px-7 text-label font-medium text-background transition-colors hover:bg-primary', focusRing)}>올려 보기</a>
        </div>
        <Soonest salon={salon} artists={artists} />
      </div>
    </section>
  )
}

/** 시술을 고르기 전이라 가장 짧은 시술을 기준으로 가장 빠른 시각을 적는다. */
function Soonest({ salon, artists }: { salon: Salon; artists: Artist[] }) {
  const { calendar } = useVisits()
  const first = calendar ? firstOpening(salon, artists, calendar, null) : null
  if (!first || !calendar) return <span className="h-11" />
  return (
    <Link href={`/reserve?artist=${first.artist.slug}&day=${first.day}&at=${clock(first.start)}`} className={cn('group text-label tabular-nums max-md:hidden', focusRing)}>
      <span className="block text-muted-foreground">가장 빠른 시각</span>
      <span className="mt-1 block text-body underline-offset-[7px] group-hover:underline">{dayWord(first.day, calendar.now.day)} {clockLabel(first.start)}, {first.artist.name}</span>
    </Link>
  )
}
