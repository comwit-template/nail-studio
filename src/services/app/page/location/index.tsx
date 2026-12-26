'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, HoursTable, Photo, sectionTitle, Title } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'

export default function Location() {
  const salon = useSalon((state) => ({ view: state.view.suspend() }))
  if (!salon.view.data) return null
  const { location, contact, name, koreanName, hours, guides, space } = salon.view.data.salon
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-40')}>
      <Title as="h1" en={sampleSite ? 'Hours' : 'Visit'}>{sampleSite ? '영업시간' : '오시는 길'}</Title>
      {!sampleSite ? (
      <div className="mt-9 grid gap-9 md:mt-16 md:grid-cols-[1.8fr_1fr] md:gap-14">
        <div className="relative self-start max-md:-mx-5">
          <Photo image={location.map} alt="약도" eager sizes="(min-width: 768px) 67vw, 100vw" className="aspect-[3/2] w-full" />
          <span style={{ left: `${location.x}%`, top: `${location.y}%` }} className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center">
            <span className="rounded-[50%] bg-primary px-6 py-4 font-serif text-[1.5rem] leading-none text-primary-foreground">{name}</span>
            <span aria-hidden="true" className="h-7 w-px bg-primary" />
          </span>
        </div>
        <div>
          <p className="text-title-lg font-light tracking-[-0.03em] text-pretty">{location.address}</p>
          <p className="mt-5 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? (
              <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
            ) : null}
            <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
          </p>
          <Guides rows={location.guides} className="mt-8" />
        </div>
      </div>
      ) : null}
      <div className={cn("grid gap-14 md:grid-cols-2 md:gap-20", sampleSite ? 'pt-8 md:pt-14' : 'pt-20 md:pt-32')}>
        <section>
          {!sampleSite ? <h2 className={sectionTitle}>영업시간</h2> : null}
          <HoursTable hours={hours} className="mt-5" />
        </section>
        <section>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <Guides rows={guides} className="mt-5" />
        </section>
      </div>
      {!sampleSite ? <ul className="grid gap-x-8 gap-y-10 pt-20 md:grid-cols-2 md:pt-32">
        {[{ name: '매장 입구', text: '', image: location.image }, ...space].map((scene) => (
          <li key={scene.name}>
            <Photo image={scene.image} alt={`${koreanName} ${scene.name}`} sizes="(min-width: 768px) 48vw, 100vw" className="aspect-[3/2] w-full max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:max-w-none" />
            {scene.text ? (
              <>
                <h2 className="mt-4 text-body font-medium">{scene.name}</h2>
                <p className="text-body text-pretty text-soft-foreground">{scene.text}</p>
              </>
            ) : null}
          </li>
        ))}
      </ul> : null}
    </div>
  )
}

function Guides({ rows, className }: { rows: { title: string; text: string }[]; className?: string }) {
  return (
    <dl className={cn('border-t border-border', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="border-b border-border py-4">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사하지 못했습니다. 주소를 직접 선택해 복사해 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '주소 복사 완료' : '주소 복사'}
    </Button>
  )
}
