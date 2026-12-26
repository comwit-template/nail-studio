'use client'

import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { canDo, designWork, firstLook, consultationNote, spanLabel, won, type Salon } from '@/lib/salon'
import { DesignTile, pageTitle, ServicePicker } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 디자인을 누르면 바로 시각으로 간다. 케어나 발처럼 디자인이 없는 시술은 직접 골라 더한다. */
export function WorkStep({ salon, draft }: { salon: Salon; draft: Draft }) {
  const { asked, by, go } = draft
  const designs = salon.designs.filter((design) => !asked || canDo(asked, designWork(salon, design)))
  const consult = salon.services.find(({ id, kind }) => kind === 'consult' && (!asked || asked.serviceIds.includes(id)))
  return (
    <>
      <h1 className={pageTitle}>상담·시술 예약</h1>
      {draft.unavailable ? <p role="alert" className="mt-3 text-body text-destructive">이 담당자에게 예약할 수 없습니다. <Button type="button" variant="plain" onClick={() => go({ artist: null, day: null, at: null })}>담당자 다시 선택</Button></p> : null}
      {asked ? (
        <p className="mt-2 text-body text-soft-foreground">
          {asked.name} {asked.role}에게 예약할 수 있는 시술입니다.{' '}
          <Button type="button" variant="plain" size="none" onClick={() => go({ artist: null, day: null, at: null })} className="inline text-body underline decoration-border-strong underline-offset-4 hover:decoration-current">모두 보기</Button>
        </p>
      ) : null}
      {consult ? (
        <div className="mt-6 border-y border-border py-4">
          <Button type="button" variant="outline" className="min-h-12 whitespace-normal px-5 text-body" onClick={() => go({ look: null, services: [consult.id], step: 'time', at: null }, 'push')}>
            방문 상담만 예약
          </Button>
          <p className="mt-2 text-label text-soft-foreground">{spanLabel(consult.minutes)} · {won(consult.price)} · {consultationNote}</p>
        </div>
      ) : null}
      <h2 className="mt-6 text-title-md">시술 예약</h2>
      <p className="mt-1 text-label text-soft-foreground">디자인을 매장에서 정하려면 시술별로 선택해 주세요.</p>
      <SegmentedControl
        aria-label="예약 방식"
        size="md"
        className="mt-3"
        options={[{ value: 'design', label: '디자인별' }, { value: 'service', label: '시술별' }]}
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
          <ServicePicker salon={salon} only={salon.services.filter(({ kind, id }) => kind !== 'consult' && (!asked || asked.serviceIds.includes(id))).map(({ id }) => id)} value={draft.serviceIds} onChange={(services) => go({ services, at: null })} />
          {!draft.work && draft.serviceIds.length ? <p className="mt-5 text-body text-soft-foreground">추가 시술은 기본 시술과 함께 선택해 주세요.</p> : null}
          {draft.work && !draft.able.length ? <p role="alert" className="mt-5 text-body text-destructive">선택한 시술을 모두 담당할 아티스트가 없습니다. 시술을 나눠 예약해 주세요.</p> : null}
        </div>
      )}
    </>
  )
}
