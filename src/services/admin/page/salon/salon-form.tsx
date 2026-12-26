'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { salonSchema, questionsSchema, type Salon } from '@/lib/salon'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { SalonContent, EditedQuestion } from '@/services/admin/state/salon'
import { CareSection } from './care-section'
import { HandsSection } from './hands-section'
import { BookingSection, HoursSection } from './hours-section'
import { MapPicker } from './map-picker'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', split: '첫 화면', hero: '첫 화면', services: '시술과 가격', extensionId: '시술과 가격', priceNote: '시술과 가격', priceImage: '시술과 가격', colors: '폴리시 색', designs: '디자인', hands: '미리보기 손 사진', note: '매장의 말',
  space: '공간 사진', hours: '영업시간과 쉬는 날', booking: '예약 받기', guides: '오시기 전에', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function SalonForm({ initial, busy, onSave }: { initial: SalonContent; busy: boolean; onSave(content: SalonContent): Promise<void> }) {
  const [salon, setSalon] = useState(initial.salon)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Salon>) => {
    setError(null)
    setSalon((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'note' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Salon[K]>) => {
    setError(null)
    setSalon((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = salonSchema.safeParse(salon)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약 시 추가 질문: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ salon: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={salon.name} helperText="타원 양쪽에 서는 큰 글자예요. 네다섯 글자가 어울려요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={salon.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <NumberInput label="타원 왼쪽에 둘 글자 수" unit="글자" value={salon.split} helperText="3이면 OVA와 LE로 나뉘어요." onChange={(split) => put({ split })} />
          <div className="sm:col-span-2"><TextInput label="첫 화면 안내 (선택)" value={salon.hero.text} onChange={(text) => set('hero', { text })} /></div>
          <ImageField label="넓은 화면 사진 (가로 3:2, 바탕을 희게)" image={salon.hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로 2:3, 바탕을 희게)" image={salon.hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
        </div>
      </AdminSection>

      <HoursSection hours={salon.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={salon.booking} onChange={(change) => set('booking', change)} />
      <CareSection salon={salon} onChange={put} />
      <HandsSection salon={salon} onChange={(hands) => put({ hands })} />

      <AdminSection title="예약 시 추가 질문" description="이름, 전화번호, 요청사항은 기본 항목입니다.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 필수 응답</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="매장의 말">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="큰 글" multiline value={salon.note.title} helperText="두 줄까지가 보기 좋아요." onChange={(title) => set('note', { title })} />
          <TextInput label="작은 글" multiline value={salon.note.text} onChange={(text) => set('note', { text })} />
          <ImageField label="넓은 화면 사진 (가로 3:2)" image={salon.note.image} onChange={(image) => image && set('note', { image })} />
          <ImageField label="휴대폰 사진 (세로 4:5)" image={salon.note.mobileImage} onChange={(mobileImage) => mobileImage && set('note', { mobileImage })} />
        </div>
      </AdminSection>

      <AdminSection title="공간 사진" description="오시는 길 화면의 아래에 보여요.">
        <RowsEditor rows={salon.space} noun="사진" blank={() => ({ name: '', text: '', image: salon.location.image })} onChange={(space) => put({ space })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2)" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="오시기 전에">
        <Guides rows={salon.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={salon.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={salon.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <div className="flex flex-wrap gap-8">
          <ImageField label="약도 (가로 3:2)" image={salon.location.map} onChange={(map) => map && set('location', { map })} />
          <ImageField label="입구 사진 (가로 3:2)" image={salon.location.image} onChange={(image) => image && set('location', { image })} />
        </div>
        <MapPicker location={salon.location} onMove={(spot) => set('location', spot)} />
        <Guides rows={salon.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 매장 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={salon.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={salon.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={salon.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={salon.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
          <TextInput label="인스타그램 주소" value={salon.contact.instagram} placeholder="https://" onChange={(instagram) => set('contact', { instagram })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Salon['guides']; noun: string; onChange(rows: Salon['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
