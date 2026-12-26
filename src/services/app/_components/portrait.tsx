'use client'

import { useState } from 'react'
import type { Artist } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { oval } from './styles'

/** 사진을 내리거나 파일을 잃어도 이름은 남긴다. */
export function Portrait({ artist, className }: { artist?: Artist; className: string }) {
  const [failed, setFailed] = useState<string>()
  const image = artist?.portrait
  if (!artist || !image || failed === image.url) return null
  const src = image.thumb && failed !== image.thumb ? image.thumb : image.url
  return (
    <img src={src} alt="" width={image.width} height={image.height} onError={() => setFailed(src)}
      className={cn(oval, 'block aspect-[4/5] shrink-0 object-cover', className)} />
  )
}
