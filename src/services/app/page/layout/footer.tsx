'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Salon } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, latin } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ salon }: { salon: Salon }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = salon
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto bg-secondary text-soft-foreground">
      <div className={cn(container, 'grid gap-10 pt-14 pb-10 lg:grid-cols-[auto_1fr_auto] lg:items-end lg:gap-16 md:pt-20')}>
        <p aria-hidden="true" className={cn(latin, 'text-[5.5rem] text-foreground md:text-[9rem]')}>{salon.name}</p>
        <address className="space-y-1 text-label not-italic">
          <p className="mb-3 text-body text-foreground">{salon.koreanName}</p>
          <p>{location.address}</p>
          <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
          {contact.email ? <p>{contact.email}</p> : null}
          {contact.instagram ? <p><Link href={contact.instagram} prefetch={false} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">인스타그램</Link></p> : null}
          {facts.length ? <p>{facts.join(' · ')}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-2 gap-x-10 text-label lg:block lg:text-right">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="inline-flex min-h-10 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption text-muted-foreground lg:col-span-3">체험용 사이트입니다. 매장 정보와 시술 가격, 예약 내역은 예시이며 사진은 AI로 만들었습니다.</p> : null}
      </div>
    </footer>
  )
}
