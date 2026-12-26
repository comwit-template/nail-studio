'use client'

import { CheckIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { KINDS, spanLabel, won, type Kind, type Salon } from '@/lib/salon'
import { cn } from '@/lib/utils'

/** 가격표. 줄을 누르면 담긴다. 손과 발은 함께 고를 수 있고, 손에 하는 젤과 디자인은 하나만 고른다. */
export function ServicePicker({ salon, value, only, onChange }: { salon: Salon; value: string[]; only?: string[]; onChange(value: string[]): void }) {
  const services = salon.services.filter(({ id }) => !only || only.includes(id))
  /** 함께 하지 않는 것끼리의 묶음. 더하기만 여러 개 고른다. */
  const place = (kind: Kind) => (kind === 'gel' || kind === 'art' ? 'hand' : kind)
  function toggle(id: string, kind: Kind) {
    if (value.includes(id)) return onChange(value.filter((other) => other !== id))
    if (kind === 'consult') return onChange([id])
    const others = value.filter((other) => !salon.services.some((row) => row.id === other && row.kind === 'consult')).filter((other) => kind === 'add' || place(salon.services.find((service) => service.id === other)!.kind) !== place(kind))
    onChange([...others, id])
  }
  return (
    <div>
      <div className="space-y-9 md:space-y-12">
        {(Object.keys(KINDS) as Kind[]).map((kind) => {
          const rows = services.filter((service) => service.kind === kind)
          return rows.length ? (
            <section key={kind} className="grid border-t border-foreground md:grid-cols-[9rem_1fr]">
              <h3 className="pt-5 text-body font-normal text-soft-foreground max-md:pb-1">{KINDS[kind]}</h3>
              <ul>
                {rows.map((service) => {
                  const on = value.includes(service.id)
                  return (
                    <li key={service.id} className="border-b border-border last:border-0">
                      <Button type="button" variant="plain" size="none" aria-pressed={on} onClick={() => toggle(service.id, kind)} className="group flex min-h-19 w-full items-center gap-4 rounded-none py-3 text-left whitespace-normal">
                        <span aria-hidden="true" className={cn('grid h-8 w-6 shrink-0 place-items-center rounded-[50%] border transition-colors', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong group-hover:border-foreground')}>{on ? <CheckIcon className="size-3.5" /> : null}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-title-sm font-normal">{service.name}</span>
                          {service.line ? <span className="mt-0.5 block text-label font-normal text-pretty text-muted-foreground">{service.line}</span> : null}
                        </span>
                        <span className="shrink-0 text-right tabular-nums">
                          <span className="block text-body font-medium">{won(service.price)}</span>
                          <span className="mt-0.5 block text-label font-normal text-muted-foreground">{spanLabel(service.minutes)}</span>
                        </span>
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ) : null
        })}
      </div>
      {salon.priceNote ? <p className="mt-6 max-w-xl text-label text-pretty text-muted-foreground">{salon.priceNote}</p> : null}
    </div>
  )
}
