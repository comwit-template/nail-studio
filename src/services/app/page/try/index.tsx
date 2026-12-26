'use client'

import { useSearchParams } from 'next/navigation'
import { firstLook, lookQuery, readLook, type Look } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, LookStudio, pageTitle } from '@/services/app/_components'
import { useSalon } from '@/services/app/state/salon'

/** 고른 모습을 주소에 둔다. 새로 고쳐도 남고, 주소를 보내면 같은 손끝이 열린다. */
export default function Try() {
  const params = useSearchParams()
  const view = useSalon((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { salon, artists } = view
  const look = readLook(salon, params) ?? firstLook(salon, salon.designs[0])
  const artist = artists.find(({ slug }) => slug === params.get('artist'))
  const change = (next: Look) => window.history.replaceState(null, '', `?${lookQuery(next)}${artist ? `&artist=${artist.slug}` : ''}`)
  return (
    <div className={cn(container, 'pt-1 pb-10 md:pt-8 md:pb-28')}>
      <LookStudio salon={salon} artists={artists} artist={artist} look={look} onChange={change}>
        <h1 className={cn(pageTitle, 'max-lg:sr-only')}>네일 미리보기</h1>
      </LookStudio>
    </div>
  )
}
