'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/artists', label: '아티스트' },
  { href: '/designs', label: '디자인' },
  { href: '/services', label: '가격' },
  { href: '/reserve', label: '예약' },
]

/** 휴대폰의 아래 막대. 화면에서 조금 띄운 긴 타원이고 예약만 체리색이다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(5.25rem+env(safe-area-inset-bottom))] bg-secondary md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-3 bottom-[calc(.75rem+env(safe-area-inset-bottom))] z-appbar rounded-pill bg-popover p-1.5 shadow-[0_10px_34px_rgb(52_34_58/.16)] ring-1 ring-foreground/5 md:hidden">
        <ul className="grid h-12 grid-cols-[0.85fr_1.55fr_1.35fr_1fr_1.2fr]">
          {tabs.map(({ href, label }) => {
            const current = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex h-full items-center justify-center rounded-pill text-label', href === '/reserve' ? 'bg-primary font-medium text-primary-foreground' : current ? 'font-semibold' : 'text-muted-foreground')}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
