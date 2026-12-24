'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { firstLook, type Hand, type Nail, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { AdminSection, ImageField, RowsEditor, TextInput } from '@/services/admin/_components'
import { coatOf, HandStage } from '@/services/app/_components'

const FINGERS = ['엄지', '검지', '중지', '약지', '새끼']
const SIZES = [['width', '너비', 2, 30], ['bed', '길이', 2, 40], ['angle', '기울기', -180, 180]] as const

/** 올려 보기의 손. 사진을 바꾸면 손톱 다섯 자리도 함께 맞춘다. */
export function HandsSection({ salon, onChange }: { salon: Salon; onChange(hands: Hand[]): void }) {
  const [first] = salon.hands
  return (
    <AdminSection title="올려 보기의 손" description="맨손톱의 한 손을 손끝이 위로 가게, 흰 바탕에서 똑바로 내려다보고 찍은 사진이 맞아요. 사진을 바꾸면 손톱 자리도 다시 맞춰 주세요.">
      <RowsEditor rows={salon.hands} noun="손" blank={(): Hand => ({ ...first, id: crypto.randomUUID().slice(0, 8), name: '' })} onChange={onChange}>
        {(hand, change) => (
          <>
            <TextInput label="이름" value={hand.name} onChange={(name) => change({ name })} />
            <TextInput label="고르는 동그라미의 색" value={hand.hex} onChange={(hex) => change({ hex: hex.trim() })} />
            <ImageField label="사진 (세로 4:5)" image={hand.image} onChange={(image) => image && change({ image })} />
            <NailPlacer salon={salon} hand={hand} onChange={(nails) => change({ nails })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}

/** 손가락을 고르고 사진에서 큐티클 가운데를 누르면 그 자리로 옮긴다. 크기와 기울기는 단추로 맞춘다. */
function NailPlacer({ salon, hand, onChange }: { salon: Salon; hand: Hand; onChange(nails: Nail[]): void }) {
  const [at, setAt] = useState(0)
  const design = salon.designs[0]
  const nail = hand.nails[at]
  const put = (change: Partial<Nail>) => onChange(hand.nails.map((other, index) => (index === at ? { ...other, ...change } : other)))
  const round = (value: number) => Math.round(value * 10) / 10
  if (!design) return null
  return (
    <div className="space-y-3 sm:col-span-2">
      <p className="text-label font-semibold">손톱 자리</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="맞출 손가락">
        {FINGERS.map((name, index) => <Button key={name} type="button" role="radio" aria-checked={index === at} variant={index === at ? 'default' : 'outline'} className={cn('h-10 px-4', index !== at && 'bg-card')} onClick={() => setAt(index)}>{name}</Button>)}
      </div>
      <div
        role="presentation"
        className="max-w-sm cursor-crosshair overflow-hidden rounded-lg border border-border"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          put({ x: round(((event.clientX - box.left) / box.width) * 100), y: round(((event.clientY - box.top) / box.width) * 100) })
        }}
      >
        <HandStage hand={hand} coat={{ ...coatOf(salon, firstLook(salon, design)), shape: 'square', length: 'short' }} label={`${hand.name} 손톱 자리`} sizes="384px" className="aspect-[4/5] w-full" />
      </div>
      <p className="text-body-sm text-muted-foreground">{FINGERS[at]}의 큐티클 가운데를 사진에서 눌러 주세요.</p>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {SIZES.map(([key, label, least, most]) => (
          <span key={key} className="flex items-center gap-1 text-label">
            <span className="mr-1 text-muted-foreground">{label}</span>
            <Button type="button" variant="outline" size="icon" className="bg-card" aria-label={`${label} 줄이기`} onClick={() => put({ [key]: Math.max(least, round(nail[key] - (key === 'angle' ? 1 : 0.2))) })}>−</Button>
            <span className="w-11 text-center tabular-nums">{nail[key]}</span>
            <Button type="button" variant="outline" size="icon" className="bg-card" aria-label={`${label} 늘리기`} onClick={() => put({ [key]: Math.min(most, round(nail[key] + (key === 'angle' ? 1 : 0.2))) })}>+</Button>
          </span>
        ))}
      </div>
    </div>
  )
}
