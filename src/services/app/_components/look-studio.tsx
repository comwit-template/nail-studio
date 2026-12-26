'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon } from '@comwit/ui/icons'
import { addDays, clock, clockLabel, dayLabel, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { focusRing } from '@/lib/interaction'
import { canDo, firstLook, firstOpening, LENGTHS, lookLabel, lookQuery, pickOf, SHAPES, spanLabel, won, workOf, type Artist, type Length, type Look, type Salon, type Shape } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { coatOf, HandStage } from './hand-stage'
import { NailIcon } from './nail-art'
import { Photo } from './photo'
import { oval } from './styles'
import { useVisits } from './use-visits'

const PARTS = ['디자인', '색', '모양과 길이', '손'] as const
type Part = (typeof PARTS)[number]
export const dayWord = (day: Day, today: Day) => (day === today ? '오늘' : day === addDays(today, 1) ? '내일' : dayLabel(day))
const lighten = (hex: string) => Number.parseInt(hex.slice(1, 3), 16) + Number.parseInt(hex.slice(3, 5), 16) + Number.parseInt(hex.slice(5, 7), 16) > 520

/** 네일 미리보기. 디자인, 색, 모양, 길이를 바꾸면 손 사진의 손톱이 바로 바뀌고, 고른 그대로 예약으로 넘어간다. */
export function LookStudio({ salon, artists, artist, look, onChange, children }: { salon: Salon; artists: Artist[]; artist?: Artist; look: Look; onChange(look: Look): void; children?: React.ReactNode }) {
  const [part, setPart] = useState<Part>('색')
  const [handId, setHandId] = useState(salon.hands[0].id)
  const [both, setBoth] = useState(false)
  const hand = salon.hands.find(({ id }) => id === handId) ?? salon.hands[0]
  const { design, color, shape, length } = look
  const set = (change: Partial<Look>) => onChange({ ...look, ...change })
  const frame = (name: Part) => cn('lg:border-t lg:border-border lg:pt-3 lg:pb-5', part !== name && 'max-lg:hidden')

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
      <div className="lg:sticky lg:top-20 lg:self-start">
        {children}
        <div className="relative max-lg:left-1/2 max-lg:max-w-[38rem] max-lg:-translate-x-1/2 max-lg:w-[clamp(15rem,calc((100svh-32.5rem)/0.92),calc(100%+2.5rem))] lg:mt-4">
          <HandStage hand={hand} coat={coatOf(salon, look)} both={both} label={`${hand.name}의 손에 올린 ${design.name}, ${lookLabel(look)}`} sizes="(min-width: 1024px) 52vw, 100vw" className="aspect-[1/0.92] w-full [mask-image:linear-gradient(to_bottom,#000_82%,transparent)] lg:aspect-square lg:max-h-[calc(100svh-13rem)]" />
          <Button type="button" variant="outline" aria-pressed={both} onClick={() => setBoth(!both)} className="absolute bottom-2 left-4 h-10 bg-background/80 px-4 font-medium lg:left-0">{both ? '한 손 보기' : '양손 보기'}</Button>
        </div>
      </div>
      <div className="min-w-0 lg:pt-2">
        <div role="tablist" aria-label="미리보기 설정" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 pt-3 lg:hidden">
          {PARTS.map((name) => (
            <Button key={name} type="button" role="tab" aria-selected={part === name} variant={part === name ? 'secondary' : 'ghost'} onClick={() => setPart(name)} className={cn('h-10 px-4 text-label', part === name ? 'bg-foreground text-background hover:bg-foreground' : 'font-normal text-soft-foreground')}>{name}</Button>
          ))}
        </div>

        <Group name="디자인" value={design.name} className={frame('디자인')}>
          <div role="radiogroup" aria-label="디자인" className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-3 lg:px-0">
            {salon.designs.map((item) => {
              const on = item.id === design.id
              return (
                <Button key={item.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} aria-label={item.name} onClick={() => onChange(firstLook(salon, item))} className={cn('block w-19 shrink-0 rounded-[50%] p-1 ring-inset lg:w-full', on ? 'ring-[1.5px] ring-foreground' : 'hover:ring-1 hover:ring-border-strong')}>
                  <span className={cn('block', oval)}><Photo image={item.image} alt="" sizes="96px" className="aspect-[4/5] w-full" /></span>
                </Button>
              )
            })}
          </div>
        </Group>

        <Group name="색" value={color.name} className={frame('색')}>
          <div role="radiogroup" aria-label="색" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 lg:mx-0 lg:flex-wrap lg:gap-2.5 lg:px-0">
            {salon.colors.map((item) => {
              const on = item.id === color.id
              return (
                <Button key={item.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} aria-label={item.name} onClick={() => set({ color: item })} style={{ backgroundColor: item.hex }} className={cn('h-16 w-11 shrink-0 rounded-[50%] ring-1 ring-foreground/10 ring-inset', on ? '' : 'hover:scale-105')}>
                  {on ? <CheckIcon className={cn('size-4', lighten(item.hex) ? 'text-foreground' : 'text-white')} /> : null}
                </Button>
              )
            })}
          </div>
        </Group>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-6 lg:gap-y-2 xl:grid-cols-[1.25fr_1.2fr_1fr] lg:border-t lg:border-border lg:pt-3 lg:pb-5">
          <Group name="모양" value={SHAPES[shape]} className={cn(part !== '모양과 길이' && 'max-lg:hidden')}>
            <div role="radiogroup" aria-label="모양" className="grid max-w-72 grid-cols-4">
              {(Object.keys(SHAPES) as Shape[]).map((item) => (
                <Button key={item} type="button" variant="plain" size="none" role="radio" aria-checked={item === shape} aria-label={SHAPES[item]} onClick={() => set({ shape: item })} className={cn('flex h-14 items-center justify-center transition-colors', item === shape ? 'text-foreground' : 'text-border-strong hover:text-muted-foreground')}>
                  <NailIcon shape={item} length="medium" className="size-13" />
                </Button>
              ))}
            </div>
          </Group>
          <Group name="길이" value={LENGTHS[length]} className={cn(part !== '모양과 길이' && 'max-lg:hidden')}>
            <SegmentedControl aria-label="길이" size="md" options={(Object.keys(LENGTHS) as Length[]).map((value) => ({ value, label: LENGTHS[value] }))} value={length} onValueChange={(next) => set({ length: next })} className="w-fit" />
          </Group>
          <Group name="손" value={hand.name} className={cn(part !== '손' && 'max-lg:hidden')}>
            <div role="radiogroup" aria-label="피부 톤" className="flex gap-2.5 px-0.5">
              {salon.hands.map((item) => (
                <Button key={item.id} type="button" variant="plain" size="none" role="radio" aria-checked={item.id === hand.id} aria-label={item.name} onClick={() => setHandId(item.id)} style={{ backgroundColor: item.hex }} className={cn('h-13 w-10 rounded-[50%] ring-offset-3 ring-offset-background', item.id === hand.id && 'ring-[1.5px] ring-foreground')} />
              ))}
            </div>
          </Group>
        </div>

        <Order salon={salon} artists={artist ? [artist] : artists} artist={artist} look={look} />
      </div>
    </div>
  )
}

function Group({ name, value, className, children }: { name: string; value: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={className}>
      <h3 className="flex h-10 items-center gap-3 text-label"><span className="font-normal text-muted-foreground">{name}</span><span className="font-medium">{value}</span></h3>
      {children}
    </section>
  )
}

/** 고른 모습의 시간과 값, 가장 빠른 예약 */
function Order({ salon, artists, artist, look }: { salon: Salon; artists: Artist[]; artist?: Artist; look: Look }) {
  const { calendar } = useVisits()
  const work = workOf(salon, { look: pickOf(look), serviceIds: [] })!
  const first = calendar ? firstOpening(salon, artists, calendar, work) : null
  const extension = look.length === 'long' ? salon.services.find(({ id }) => id === salon.extensionId) : undefined
  const href = `/reserve?${lookQuery(look)}`
  const selected = artist ? `&artist=${artist.slug}` : ''
  return (
    <div className="mt-4 border-t border-foreground pt-4 lg:mt-2 lg:pt-5">
      <div aria-live="polite" className="flex items-end justify-between gap-4">
        <p className="min-w-0">
          <span className="block truncate text-title-lg font-normal tracking-[-0.03em] md:text-[1.75rem] md:leading-tight">{look.design.name}</span>
          <span className="mt-1 block text-label text-soft-foreground">{lookLabel(look)}</span>
        </p>
        <p className="shrink-0 text-right tabular-nums">
          <span className="block text-title-md font-medium">{won(work.price)}</span>
          <span className="mt-1 block text-label text-soft-foreground">{spanLabel(work.minutes)}</span>
        </p>
      </div>
      {extension ? <p className="mt-2 text-label text-muted-foreground">{extension.name} {won(extension.price)} · {spanLabel(extension.minutes)} 포함</p> : null}
      {artist ? <p className="mt-2 text-label">{canDo(artist, work) ? `담당 · ${artist.name}` : `${artist.name}에게는 이 조합을 예약할 수 없습니다. 다른 디자인이나 담당자를 선택해 주세요.`}</p> : null}
      <div className={cn('mt-4 grid gap-2', first && 'min-[360px]:grid-cols-[1fr_auto]')}>
        <Button asChild className="min-h-13 px-2 text-body max-sm:text-label font-medium"><Link href={`${href}${selected}&step=time`}>{artist && !canDo(artist, work) ? '담당자 다시 선택' : '예약 날짜·시간 선택'}</Link></Button>
        {first && calendar ? (
          <Link href={`${href}&artist=${first.artist.slug}&day=${first.day}&at=${clock(first.start)}&step=time`} className={cn('flex min-h-13 flex-col items-center justify-center rounded-pill border border-border-strong px-3 text-center text-label leading-tight tabular-nums transition-colors hover:border-foreground', focusRing)}>
            <span className="block text-caption text-muted-foreground">가장 빠른 예약</span>
            {dayWord(first.day, calendar.now.day)} {clockLabel(first.start)}
          </Link>
        ) : null}
      </div>
      <p className="mt-3 text-caption text-muted-foreground">화면과 실제 젤 색상은 다를 수 있어요.</p>
    </div>
  )
}
