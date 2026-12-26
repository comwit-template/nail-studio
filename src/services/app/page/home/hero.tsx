'use client'

import { focusRing } from '@/lib/interaction'
import { designWork, won, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, Picture } from '@/services/app/_components'
import { widthOf } from './word'

/**
 * 우윳빛 종이에 난 타원에서 손이 나오고, 이름이 타원 양쪽으로 갈라져 화면 너비를 채운다.
 * 사진의 바탕은 흰색이라 multiply 로 겹치면 화면의 우윳빛과 이어진다. 크기는 globals.css 의 .hero 에서 정한다.
 */
export function Hero({ salon }: { salon: Salon }) {
  const { name, split, koreanName } = salon
  const design = salon.designs[0]
  const work = designWork(salon, design)
  const [left, right] = [name.slice(0, split), name.slice(split)]
  return (
    <section className="hero relative -mt-15 overflow-hidden md:-mt-18" style={{ '--left': widthOf(left), '--right': widthOf(right) } as React.CSSProperties}>
      <h1 className="sr-only">{name} {koreanName}</h1>
      <div className="hero-photo aperture mix-blend-multiply"><Picture image={salon.hero.image} mobileImage={salon.hero.mobileImage} alt="타원 밖으로 손끝을 내민 체리색 손톱의 손" eager media="(min-width: 768px) and (min-aspect-ratio: 1)" className="size-full bg-transparent" /></div>
      <p aria-hidden="true" lang="en" className="hero-left font-serif"><span className="part-left block">{left}</span></p>
      <p aria-hidden="true" lang="en" className="hero-right font-serif"><span className="part-right block">{right}</span></p>
      <div className={cn(container, 'hero-foot appear')}>
        <div>
          {salon.hero.text ? <p className="max-w-72 text-body text-balance text-soft-foreground md:text-[1.125rem] md:font-normal">{salon.hero.text}</p> : null}
          <p className="mt-1 text-body font-medium tabular-nums md:text-[1.375rem] md:font-normal">{design.name} · {won(work.price)} · {work.minutes}분</p>
          <a href="#try" className={cn('mt-3 inline-flex min-h-12 items-center rounded-pill bg-foreground px-6 text-label font-medium text-background transition-colors hover:bg-primary', focusRing)}>네일 미리보기</a>
        </div>
      </div>
    </section>
  )
}
