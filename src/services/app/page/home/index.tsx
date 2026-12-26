'use client'

import Link from 'next/link'
import { focusRing } from '@/lib/interaction'
import { artistLink, portfolio, pieceLink, KINDS, won, type Artist, type Kind, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, DesignTile, HoursTable, oval, Photo, Portrait, Picture, textLink, Title } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'
import { sampleSite } from '@/lib/site-mode'
import { Hero } from './hero'

export default function Home() {
  const salon = useSalon((state) => ({ view: state.view.suspend() }))
  if (!salon.view.data) return null
  const { salon: info, artists } = salon.view.data
  return (
    <>
      <Hero salon={info} />
      <Artists salon={info} artists={artists} />
      <Monthly salon={info} artists={artists} />
      <Note salon={info} />
      {!sampleSite ? <Visit salon={info} /> : null}
    </>
  )
}

function Artists({ salon, artists }: { salon: Salon; artists: Artist[] }) {
  const consult = salon.services.some((item) => item.kind === 'consult' && artists.some((artist) => artist.serviceIds.includes(item.id)))
  if (!artists.length) return null
  return (
    <section className={cn(container, 'mt-6 md:mt-12 lg:mt-2', sampleSite && 'max-sm:[@media(max-height:45rem)]:mt-2')}>
      <div className={cn('grid items-center gap-3 border-t border-border-strong pt-3 lg:grid-cols-[1fr_2.65fr] lg:gap-x-7 lg:gap-y-1 lg:pt-6', sampleSite && 'max-sm:[@media(max-height:45rem)]:gap-y-1.5')}>
        <div className="lg:self-end">
          <h2 className="text-[1.375rem] font-normal tracking-[-0.035em] text-pretty break-keep md:text-[1.625rem]">{consult ? '디자인은 매장에서 정해도 돼요' : '네일 아티스트'}</h2>
          <p className="mt-1 text-body text-pretty text-soft-foreground">{salon.hero.text || (consult ? '마음에 드는 아티스트와 먼저 상담하세요.' : '아티스트별 시술과 가격을 확인하세요.')}</p>
        </div>
        <ul className="grid grid-cols-3 items-center gap-3 sm:gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {artists.slice(0, 3).map((artist) => {
            const design = portfolio(salon, artist)[0]
            const preview = sampleSite && !artist.portrait && design
            return (
              <li key={artist.id}>
                <Link href={artistLink(artist)} className={cn('group block text-center lg:flex lg:items-center lg:gap-3 lg:text-left', focusRing)}>
                  <span className={cn('relative mx-auto block w-full max-w-44 shrink-0 empty:hidden lg:mx-0 lg:w-[54%]', preview && 'aspect-[4/5]', sampleSite && 'max-sm:max-w-[clamp(3rem,70svh-27rem,11rem)]')}>
                    <Portrait artist={artist} className={preview ? 'w-[68%]' : 'w-full'} />
                    {design ? (
                      <span className={cn('block only:w-full not-only:absolute not-only:right-0 not-only:bottom-0 not-only:ring-[3px] not-only:ring-background', preview ? 'w-[74%]' : 'not-only:w-[45%]', oval)}>
                        <Photo image={design.image} alt={design.name} eager sizes="180px" className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-105" />
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-2 block lg:mt-0">
                    <span className="block text-body font-medium group-hover:underline md:text-title-md">{artist.name} ↗</span>
                    <span className="mt-0.5 block text-label break-keep text-soft-foreground">{artist.line.split(' · ')[0]}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-3 lg:self-start">
          <Link href="/artists" className={cn('inline-flex min-h-12 items-center rounded-pill bg-foreground px-6 text-label font-medium text-background hover:bg-primary', focusRing)}>{consult ? '아티스트와 상담 예약' : '아티스트 모두 보기'}</Link>
          <Link href="/designs" className={textLink}>디자인 전체 보기</Link>
        </div>
      </div>
    </section>
  )
}

/** 이달의 디자인. 타원 네 개를 엇갈려 건다. */
function Monthly({ salon, artists }: { salon: Salon; artists: Artist[] }) {
  const chosen = salon.designs.filter(({ monthly }) => monthly)
  const shown = (chosen.length ? chosen : salon.designs).slice(0, 4)
  return (
    <section className={cn(container, 'pt-24 md:pt-44')}>
      <Title en={chosen.length ? 'This month' : 'Designs'}>{chosen.length ? '이달의 디자인' : '네일 디자인'}</Title>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-4 md:gap-x-8 lg:gap-x-12">
        {shown.map((design) => (
          <li key={design.id} className="even:mt-12 md:even:mt-24">
            <Link href={pieceLink(salon, artists, design)} className={cn('block', focusRing)}><DesignTile salon={salon} design={design} sizes="(min-width: 768px) 24vw, 46vw" /></Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center md:mt-14"><Link href="/try" className={textLink}>손 사진으로 색상 미리보기</Link></p>
    </section>
  )
}

/** 손을 맡은 자리의 사진과 매장의 말. 옆에 갈래마다 가장 낮은 값을 둔다. */
function Note({ salon }: { salon: Salon }) {
  const { title, text, image, mobileImage } = salon.note
  const kinds = (Object.keys(KINDS) as Kind[]).flatMap((kind) => {
    const prices = salon.services.filter((service) => service.kind === kind).map(({ price }) => price)
    return kind !== 'consult' && kind !== 'add' && prices.length ? [{ kind, from: Math.min(...prices) }] : []
  })
  return (
    <section className={sampleSite ? "py-20 md:py-28" : "pt-24 md:pt-44"}>
      {!sampleSite ? <Picture image={image} mobileImage={mobileImage} alt="손님의 손에 색을 올리는 아티스트의 손" className="aspect-[4/5] w-full md:aspect-[2/1]" /> : null}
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
