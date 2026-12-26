'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { phoneSchema, pickOf, readAnswers, type SalonView } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { container, useVisits } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useSalon } from '@/services/app/state/salon'
import { ConfirmStep } from './confirm-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { Steps } from './steps'
import { Summary } from './summary'
import { TimeStep } from './time-step'
import { STEPS, useDraft } from './use-draft'
import { WorkStep } from './work-step'

export default function Reserve() {
  const salon = useSalon((state) => ({ view: state.view.suspend() }))
  return salon.view.data ? <ReserveSteps view={salon.view.data as SalonView} /> : null
}

/** 디자인이나 시술 → 아티스트와 시각 → 예약자 → 확인. 고른 것은 주소에, 예약자 정보는 이 화면에만 둔다. */
function ReserveSteps({ view }: { view: SalonView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useVisits()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const { work, day, time, step, go } = draft

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(view.questions, person.answers)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 입력해 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '개인정보 수집 및 이용에 동의해 주세요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    if (!work || !day || !time) return
    // 새로 고치면 예약자 정보만 비므로 그 단계로 돌려보낸다.
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    const sent = await booking.actions.request({
      ...person, artistId: time.artist.id, look: work.look && pickOf(work.look), serviceIds: draft.serviceIds, referenceId: work.reference?.id, day, start: time.start, minutes: work.minutes, price: work.price, agreed: true,
    })
    if (sent) router.push('/booking')
  }

  const bar = { step, ready: step === 'work' ? !draft.unavailable && work !== null && draft.able.length > 0 : step === 'time' ? time !== null : true, busy: booking.busy, draft, onNext: next }
  return (
    <div className={cn(container, 'pt-3 pb-36 md:pt-8 lg:pb-28')}>
      <Steps draft={draft} />
      <div className={cn('mt-6 grid gap-10 md:mt-9 lg:gap-16', work && 'lg:grid-cols-[1fr_22rem]')}>
        <div className="min-w-0">
          {failed ? <p role="alert" className="mb-5 text-body text-destructive">{failed}</p> : null}
          {step === 'work' ? <WorkStep salon={view.salon} draft={draft} /> : null}
          {step === 'time' ? <TimeStep salon={view.salon} draft={draft} /> : null}
          {step === 'person' ? (
            <PersonStep
              person={person}
              questions={view.questions}
              errors={errors}
              onChange={(change) => {
                setErrors({})
                setPerson((now) => ({ ...now, ...change }))
              }}
            />
          ) : null}
          {step === 'confirm' && work && day && time ? (
            <ConfirmStep visit={{ work, artist: time.artist, day, start: time.start }} person={person} questions={view.questions} />
          ) : null}
        </div>
        <Summary salon={view.salon} {...bar} />
      </div>
      <NextBar {...bar} />
    </div>
  )
}
