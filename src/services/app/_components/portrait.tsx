'use client'

import { useState } from 'react'
import type { Artist } from '@/lib/salon'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { oval } from './styles'

/** 사진을 내리거나 파일을 잃어도 이름은 남긴다. */
export function Portrait({ artist, className }: { artist?: Artist; className: string }) {
  const [failed, setFailed] = useState<string>()
  if (!artist) return null
  const frame = cn(oval, 'block aspect-[4/5] shrink-0', className)
  const image = artist.portrait
  if (!image || failed === image.url) {
    return sampleSite ? (
      <span aria-hidden="true" data-portrait className={cn(frame, 'border border-border-strong/60 bg-muted/50')} />
    ) : null
  }
  const src = image.thumb && failed !== image.thumb ? image.thumb : image.url
  return (
    <img data-portrait src={src} alt="" width={image.width} height={image.height} onError={() => setFailed(src)}
      className={cn(frame, 'object-cover')} />
  )
}
