import { useId } from 'react'
import type { Hand, Look, Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { NailArt, type Coat } from './nail-art'
import { Photo } from './photo'

export const coatOf = (salon: Salon, { design, color, shape, length }: Look): Coat => ({
  pattern: design.pattern, color, shape, length, ground: salon.colors.find(({ id }) => id === design.groundId) ?? null,
})

const half = 'aspect-[4/5] w-1/2 [mask-image:linear-gradient(to_bottom,#000_78%,transparent_97%)]'

/**
 * 손 사진 위에 고른 손톱을 겹친다. 사진과 그림이 같은 비율과 같은 자리로 잘리므로 크기가 바뀌어도 어긋나지 않는다.
 * 두 손은 한 손을 거울처럼 뒤집은 것이라 열 손가락이 모두 맞는다.
 * 손 사진은 multiply 로 겹치므로 이 칸이 바탕색을 직접 깐다.
 */
export function HandStage({ hand, coat, label, both, sizes, className }: { hand: Hand; coat: Coat; label: string; both?: boolean; sizes: string; className?: string }) {
  const id = useId().replaceAll(':', '')
  const one = (key: string, frame: string) => (
    <div key={key} className={cn('relative isolate overflow-hidden bg-background', frame)}>
      <Photo image={hand.image} alt={key === 'left' ? label : ''} sizes={sizes} className="absolute inset-0 size-full bg-transparent object-top mix-blend-multiply" />
      <NailArt id={`${id}${key}`} hand={hand} coat={coat} className="absolute inset-0 size-full" />
    </div>
  )
  return both ? (
    <div className={cn('flex items-center justify-center overflow-hidden', className)}>
      {one('left', half)}
      {one('right', cn(half, '-scale-x-100'))}
    </div>
  ) : (
    one('left', className ?? '')
  )
}
