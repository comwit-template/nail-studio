'use client'

import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { canDo, designWork, firstLook, type Salon } from '@/lib/salon'
import { DesignTile, pageTitle, ServicePicker } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 디자인을 누르면 바로 시각으로 간다. 케어나 발처럼 디자인이 없는 시술은 직접 골라 더한다. */
export function WorkStep({ salon, draft }: { salon: Salon; draft: Draft }) {
  const { asked, by, go } = draft
  const designs = salon.designs.filter((design) => !asked || canDo(asked, designWork(salon, design)))
  return (
    <>
      <h1 className={pageTitle}>{by === 'design' ? '무엇을 올릴까요?' : '어떤 시술을 받을까요?'}</h1>
      {asked ? (
        <p className="mt-2 text-body text-soft-foreground">
          {asked.name} 님이 하는 것만 보여요.{' '}
          <Button type="button" variant="plain" size="none" onClick={() => go({ artist: null, day: null, at: null })} className="inline text-body underline decoration-border-strong underline-offset-4 hover:decoration-current">모두 보기</Button>
        </p>
      ) : null}
      <SegmentedControl
        aria-label="고르는 방법"
        size="md"
        className="mt-6"
        options={[{ value: 'design', label: '디자인으로' }, { value: 'service', label: '시술로' }]}
        value={by}
        onValueChange={(next) => go({ look: null, services: next === 'design' ? null : [], at: null, step: 'work' })}
      />
      {by === 'design' ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
          {designs.map((design, index) => (
            <li key={design.id}>
              <Button type="button" variant="plain" size="none" aria-label={design.name} onClick={() => go({ look: firstLook(salon, design), services: null, at: null, step: 'time' }, 'push')} className="block w-full rounded-none whitespace-normal">
                <DesignTile salon={salon} design={design} eager={index < 4} sizes="(min-width: 1024px) 20vw, 46vw" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 max-w-4xl">
          <ServicePicker salon={salon} only={asked?.serviceIds} value={draft.serviceIds} onChange={(services) => go({ services, at: null })} />
          {!draft.work && draft.serviceIds.length ? <p className="mt-5 text-body text-soft-foreground">더하기는 다른 시술과 함께 받을 수 있어요.</p> : null}
          {draft.work && !draft.able.length ? <p role="alert" className="mt-5 text-body text-destructive">한 분이 이어서 할 수 없는 조합이에요. 하나를 빼고 나누어 예약해 주세요.</p> : null}
        </div>
      )}
    </>
  )
}
