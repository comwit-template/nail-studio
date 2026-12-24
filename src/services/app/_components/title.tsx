import { cn } from '@/lib/utils'
import { latin } from './styles'

/** 큰 영어 이름과 가는 한국어 제목 한 쌍. 화면마다 같은 모양으로 시작한다. */
export function Title({ en, children, as: Tag = 'h2', className }: { en: string; children: React.ReactNode; as?: 'h1' | 'h2'; className?: string }) {
  return (
    <Tag className={cn('flex flex-col gap-3 md:gap-5', className)}>
      <span lang="en" aria-hidden="true" className={cn(latin, Tag === 'h1' ? 'text-[clamp(4rem,10vw,9.5rem)]' : 'text-[clamp(3.25rem,7.4vw,7rem)]')}>{en}</span>
      <span className="text-[1.125rem] leading-[1.5] font-light tracking-[-0.02em] text-balance md:text-[1.375rem]">{children}</span>
    </Tag>
  )
}
