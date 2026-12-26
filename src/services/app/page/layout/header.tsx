'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Salon } from '@/lib/salon'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu, visitLabel } from './menu'

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}
const link = cn('flex min-h-11 items-center text-label whitespace-nowrap underline-offset-8 hover:underline', focusRing)

/** 가운데 작은 이름, 양쪽에 메뉴. 홈에서는 큰 이름이 지나간 뒤에 작은 이름이 나타난다. */
export function Header({ salon }: { salon: Salon }) {
  const pathname = usePathname()
  const moved = useSyncExternalStore(onScroll, () => scrollY > 24, () => false)
  const passed = useSyncExternalStore(onScroll, () => scrollY > innerHeight * 0.5, () => false)
  const quiet = pathname === '/' && !passed
  const item = (href: string, label: string, className?: string) => (
    <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline decoration-1', className)}>{label}</Link>
  )
  return (
    <header className={cn('sticky top-0 z-sticky transition-colors duration-base', moved && 'bg-background/88 backdrop-blur-xl')}>
      <div className={cn(container, 'grid h-15 grid-cols-[1fr_auto_1fr] items-center md:h-18')}>
        <nav aria-label="주요 메뉴" className="flex gap-7 max-md:contents lg:gap-9">
          {menu.slice(0, 3).map(({ href, label }) => item(href, label, 'max-md:hidden'))}
          <span className="md:hidden">{item('/location', visitLabel)}</span>
        </nav>
        <Link href="/" aria-label={`${salon.name} ${salon.koreanName} 첫 화면`} tabIndex={quiet ? -1 : undefined} className={cn('flex min-h-11 items-center font-serif text-[1.625rem] leading-none tracking-[0.02em] transition-opacity duration-slow', quiet && 'pointer-events-none opacity-0', focusRing)}>
          {salon.name}
        </Link>
        <div className="flex items-center justify-end gap-7 lg:gap-9">
          {item('/location', visitLabel, 'max-md:hidden')}
          {item('/booking', '예약 확인')}
          <Link href="/reserve" className={cn('flex h-10 items-center rounded-pill bg-foreground px-6 text-label font-medium text-background transition-colors hover:bg-primary max-md:hidden', focusRing)}>예약</Link>
        </div>
      </div>
    </header>
  )
}
