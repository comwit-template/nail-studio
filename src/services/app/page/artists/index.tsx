'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { focusRing } from '@/lib/interaction'
import { artistLink, consultLink, designWork, firstLook, lookQuery, portfolio, spanLabel, won } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, oval, pageTitle, Photo, sectionTitle, textLink } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'

export default function Artists() {
  const params = useSearchParams()
  const view = useSalon((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { artists, salon } = view
  const artist = artists.find(({ slug }) => slug === params.get('artist')) ?? artists[0]
  if (!artist) return <p className={cn(container, 'py-16')}>현재 예약 가능한 아티스트가 없습니다.</p>
  const designs = portfolio(salon, artist)
  const design = designs.find(({ id }) => id === params.get('piece')) ?? designs[0]
  const work = design && designWork(salon, design)
  const services = salon.services.filter(({ id }) => artist.serviceIds.includes(id))
  const consult = services.find((item) => item.kind === 'consult')
  const treatments = services.filter(({ kind }) => kind !== 'consult')
  const reviews = artist.reviews?.filter(({ approved }) => approved)
  const last = artist.role.charCodeAt(artist.role.length - 1)
  const particle = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 ? '과' : '와'
  const book = `/reserve?artist=${artist.slug}&services=`
  return (
    <div className={cn(container, 'max-w-6xl pt-2 pb-28 md:pt-8')}>
      <nav aria-label="아티스트" className="flex flex-wrap gap-x-6 border-b border-border md:gap-x-9">
        {artists.map((item) => (
          <Link key={item.id} href={artistLink(item)} aria-current={item.id === artist.id ? 'page' : undefined}
            className={cn('flex min-h-12 items-center border-b-2 text-body', focusRing, artist.id === item.id ? 'border-foreground font-medium' : 'border-transparent text-soft-foreground')}>
            {item.name}
          </Link>
        ))}
      </nav>
      <div className={cn('mt-4 grid items-start gap-x-14 gap-y-3 md:mt-10', design && 'md:grid-cols-[1fr_1.1fr]')}>
        <div className={cn(design && 'md:col-start-2')}>
          <h1 className={pageTitle}>{artist.name} <span className="text-body text-soft-foreground">{artist.role}</span></h1>
          <p className="mt-1 text-body text-pretty md:mt-3">{artist.line}</p>
          {sampleSite || design?.aiExample ? <p className="mt-1 text-label text-muted-foreground">{[sampleSite && '가상 아티스트', design?.aiExample && 'AI 디자인 예시'].filter(Boolean).join(' · ')}</p> : null}
        </div>
        {design ? (
          <div className="grid grid-cols-[1fr_20%] items-center gap-4 md:sticky md:top-24 md:col-start-1 md:row-span-3 md:row-start-1 md:block">
            <Photo image={design.image} alt={design.name} sizes="(min-width: 768px) 500px, 72vw" eager className={cn(oval, 'mx-auto aspect-[4/5] w-full max-w-[min(57svh,30rem)] max-md:max-w-[26svh]')} />
            {designs.length > 1 ? (
              <ul aria-label="디자인 사진" className="no-scrollbar flex max-h-[33svh] flex-col gap-2 overflow-auto p-1 md:mt-5 md:flex-row md:justify-center-safe md:gap-4">
                {designs.map((item) => (
                  <li key={item.id} className="shrink-0">
                    <Link href={artistLink(artist, item)} scroll={false} aria-current={item.id === design.id ? 'true' : undefined}
                      className={cn('mx-auto block w-11 rounded-[50%] md:w-16', focusRing, item.id === design.id && 'ring-1 ring-foreground ring-offset-2 ring-offset-background')}>
                      <Photo image={item.image} alt={item.name} sizes="72px" className={cn(oval, 'aspect-[4/5] w-full')} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        <div className={cn(design && 'md:col-start-2')}>
          {work ? (
            <div className="border-t border-border pt-4">
              <h2 className={sectionTitle}>{design.name}{!design.original && !design.aiExample ? ' · 디자인 예시' : null}</h2>
              <p className="mt-1 text-label text-soft-foreground">{work.services.map(({ name }) => name).join(' + ')} · {won(work.price)} · {spanLabel(work.minutes)}</p>
            </div>
          ) : null}
          {consult ? (
            <div className="mt-4">
              <Link href={consultLink(consult, artist, design)} className={cn('flex min-h-13 items-center justify-center rounded-pill bg-primary px-4 text-center text-body font-medium text-primary-foreground', focusRing)}>
                {artist.name} {artist.role}{particle} 상담 예약
              </Link>
              <p className="mt-2 text-label text-pretty text-soft-foreground">방문 상담만 {spanLabel(consult.minutes)} · {won(consult.price)}{sampleSite ? ' (예시)' : null}. 시술은 별도 예약입니다.</p>
            </div>
          ) : null}
          {design ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-5">
              <Link className={textLink} href={`/reserve?${lookQuery(firstLook(salon, design))}&artist=${artist.slug}`}>이 디자인으로 시술 예약</Link>
              <Link className={textLink} href={`/try?design=${design.id}&artist=${artist.slug}`}>색상 미리보기</Link>
            </div>
          ) : null}
          {reviews?.length ? (
            <section className="mt-8 border-t border-foreground pt-5">
              <h2 className={sectionTitle}>고객 후기</h2>
              {reviews.map(({ body }, i) => <blockquote key={i} className="border-b border-border py-4 text-body text-pretty break-words">{body}</blockquote>)}
            </section>
          ) : null}
          {treatments.length ? (
            <section className="mt-8 border-t border-foreground pt-5">
              <h2 className={sectionTitle}>시술과 가격</h2>
              <p className="mt-2 text-label text-pretty text-soft-foreground">시술을 예약하고 색과 디자인은 매장에서 정할 수 있습니다.</p>
              <ul className="mt-3">
                {treatments.map(({ id, name, minutes, price, kind }) => (
                  <li key={id} className="flex min-h-12 items-center justify-between gap-3 border-b border-border text-label">
                    <span>{kind === 'add' ? '추가 · ' : null}{name}</span>
                    <span className="shrink-0 tabular-nums">{spanLabel(minutes)} · {won(price)}</span>
                  </li>
                ))}
              </ul>
              <Link href={book} className={cn(textLink, 'mt-2')}>{artist.name}에게 시술 예약</Link>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
