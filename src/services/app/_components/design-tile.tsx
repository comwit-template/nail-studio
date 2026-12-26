import { designWork, spanLabel, won, type Design, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { Photo } from './photo'
import { oval } from './styles'

/** 타원 안에 든 디자인 한 칸. 누르는 요소는 부르는 쪽이 감싼다. */
export function DesignTile({ salon, design, sizes, eager }: { salon: Salon; design: Design; sizes: string; eager?: boolean }) {
  const { minutes, price } = designWork(salon, design)
  return (
    <span className="group/tile block w-full text-center">
      <span className={cn('block', oval)}>
        <Photo image={design.image} alt={`${design.name} 디자인을 한 손`} eager={eager} sizes={sizes} className="aspect-[4/5] w-full transition-transform duration-[1.1s] ease-out group-hover/tile:scale-[1.06]" />
      </span>
      <span className="mt-4 block text-title-sm font-normal md:text-title-md">{design.name}</span>
      {design.original ? null : <span className="mt-1 block text-caption text-muted-foreground">{design.aiExample ? 'AI 예시' : '디자인 예시'}</span>}
      <span className="mt-1 block text-label font-normal text-muted-foreground tabular-nums">{spanLabel(minutes)}, {won(price)}</span>
    </span>
  )
}
