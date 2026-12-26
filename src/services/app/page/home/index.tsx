'use client'

import { useState } from 'react'
import Link from 'next/link'
import { focusRing } from '@/lib/interaction'
import { firstLook, KINDS, won, type Artist, type Kind, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, DesignTile, HoursTable, LookStudio, oval, Photo, Picture, textLink, Title } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'
import { Hero } from './hero'

export default function Home() {
  const salon = useSalon((state) => ({ view: state.view.suspend() }))
  if (!salon.view.data) return null
  const { salon: info, artists } = salon.view.data
  return (
    <>
      <Hero salon={info} />
      <TryOn salon={info} artists={artists} />
      <Monthly salon={info} />
      <Note salon={info} />
      <Visit salon={info} />
    </>
  )
}

function TryOn({ salon, artists }: { salon: Salon; artists: Artist[] }) {
  const [look, setLook] = useState(() => firstLook(salon, salon.designs[0]))
  return (
    <section id="try" className={cn(container, 'scroll-mt-14 pt-16 md:pt-32')}>
      <LookStudio salon={salon} artists={artists} look={look} onChange={setLook}>
        <Title en="Try it on">네일 미리보기</Title>
      </LookStudio>
    </section>
  )
}

/** 이달의 디자인. 타원 네 개를 엇갈려 건다. */
function Monthly({ salon }: { salon: Salon }) {
  const chosen = salon.designs.filter(({ monthly }) => monthly)
  const shown = (chosen.length ? chosen : salon.designs).slice(0, 4)
  return (
    <section className={cn(container, 'pt-24 md:pt-44')}>
      <Title en="This month">이달의 디자인</Title>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-4 md:gap-x-8 lg:gap-x-12">
        {shown.map((design) => (
          <li key={design.id} className="even:mt-12 md:even:mt-24">
            <Link href={`/try?design=${design.id}`} className={cn('block', focusRing)}><DesignTile salon={salon} design={design} sizes="(min-width: 768px) 24vw, 46vw" /></Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center md:mt-14"><Link href="/designs" className={textLink}>디자인 모두 보기</Link></p>
    </section>
  )
}

/** 손을 맡은 자리의 사진과 매장의 말. 옆에 갈래마다 가장 낮은 값을 둔다. */
function Note({ salon }: { salon: Salon }) {
  const { title, text, image, mobileImage } = salon.note
  const kinds = (Object.keys(KINDS) as Kind[]).flatMap((kind) => {
    const prices = salon.services.filter((service) => service.kind === kind).map(({ price }) => price)
    return kind !== 'add' && prices.length ? [{ kind, from: Math.min(...prices) }] : []
  })
  return (
    <section className="pt-24 md:pt-44">
      <Picture image={image} mobileImage={mobileImage} alt="손님의 손에 색을 올리는 아티스트의 손" className="aspect-[4/5] w-full md:aspect-[2/1]" />
      <div className={cn(container, 'grid gap-10 pt-9 md:grid-cols-2 md:gap-20 md:pt-16')}>
        <div>
          <h2 className="text-[1.75rem] leading-[1.35] font-light tracking-[-0.04em] text-balance break-keep whitespace-pre-line md:text-[2.75rem]">{title}</h2>
          {text ? <p className="mt-5 max-w-lg text-body text-balance break-keep text-soft-foreground">{text}</p> : null}
        </div>
        <div>
          <dl className="border-t border-foreground">
            {kinds.map(({ kind, from }) => (
              <div key={kind} className="flex items-baseline justify-between border-b border-border py-4 text-body tabular-nums"><dt>{KINDS[kind]}</dt><dd>{won(from)}부터</dd></div>
            ))}
          </dl>
          <Link href="/services" className={cn(textLink, 'mt-3')}>시술과 가격 보기</Link>
        </div>
      </div>
    </section>
  )
}

function Visit({ salon }: { salon: Salon }) {
  const { location } = salon
  return (
    <section className={cn(container, 'grid items-center gap-10 pt-24 pb-24 md:grid-cols-[1fr_1.1fr] md:gap-20 md:pt-44 md:pb-40')}>
      <div>
        <Title en="Visit">오시는 길</Title>
        <p className="mt-8 text-body md:mt-12">{location.address}</p>
        <HoursTable hours={salon.hours} className="mt-5" />
        <Link href="/location" className={cn(textLink, 'mt-3')}>교통·주차 안내</Link>
      </div>
      <div className={cn(oval, 'max-md:-mx-2 max-md:rounded-none')}><Photo image={location.image} alt={`${salon.koreanName} 입구`} sizes="(min-width: 768px) 52vw, 100vw" className="aspect-[3/2] w-full" /></div>
    </section>
  )
}
