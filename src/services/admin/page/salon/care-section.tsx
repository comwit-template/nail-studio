'use client'

import { firstLook, KINDS, LENGTHS, PATTERNS, SHAPES, type Color, type Kind, type Length, type Pattern, type Salon, type Shape } from '@/lib/salon'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import { coatOf, HandStage } from '@/services/app/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const NONE = '없음'
/** 이름으로 고르고 주소로 저장한다. */
function PickOne({ label, items, value, none, onChange }: { label: string; items: { id: string; name: string }[]; value: string | null; none?: boolean; onChange(id: string | null): void }) {
  const names = items.map(({ name }) => name)
  return <PickChips label={label} options={none ? [NONE, ...names] : names} value={items.find(({ id }) => id === value)?.name ?? NONE} onChange={(name) => onChange(items.find((item) => item.name === name)?.id ?? null)} />
}
function PickKey<K extends string>({ label, table, value, onChange }: { label: string; table: Record<K, string>; value: K; onChange(value: K): void }) {
  const list = Object.entries(table) as [K, string][]
  return <PickChips label={label} options={list.map(([, name]) => name)} value={table[value]} onChange={(name) => onChange(list.find((item) => item[1] === name)![0])} />
}

/** 시술, 색, 디자인. 디자인 목록과 올려 보기, 가격표, 예약이 모두 이 목록을 쓴다. */
export function CareSection({ salon, onChange }: { salon: Salon; onChange(change: Partial<Salon>): void }) {
  const { services, designs, colors } = salon
  const works = services.filter(({ kind }) => kind !== 'add')
  return (
    <>
      <AdminSection title="시술과 가격" description="걸리는 시간만큼 예약표를 비워요. 함께 고른 시술은 시간과 값을 더해요. ‘더하기’는 다른 시술에 붙일 때만 받아요.">
        <RowsEditor rows={services} noun="시술" blank={() => ({ id: newId(), name: '', kind: 'gel' as Kind, line: '', minutes: 60, price: 0 })} onChange={(rows) => onChange({ services: rows, extensionId: rows.some(({ id }) => id === salon.extensionId) ? salon.extensionId : null })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} />
              <div className="sm:col-span-2"><PickKey label="갈래" table={KINDS} value={row.kind} onChange={(kind) => change({ kind })} /></div>
              <NumberInput label="걸리는 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <NumberInput label="가격" unit="원" value={row.price} onChange={(price) => change({ price })} />
            </>
          )}
        </RowsEditor>
        <PickOne label="‘길게’를 고르면 함께 담는 시술" none items={services.filter(({ kind, name }) => kind === 'add' && name)} value={salon.extensionId} onChange={(extensionId) => onChange({ extensionId })} />
        <TextInput label="가격표 아래에 적는 말" multiline value={salon.priceNote} onChange={(priceNote) => onChange({ priceNote })} />
        <ImageField label="가격 화면 사진 (가로 3:2, 왼쪽과 바탕을 희게)" image={salon.priceImage} onChange={(priceImage) => priceImage && onChange({ priceImage })} />
      </AdminSection>

      <AdminSection title="폴리시 색" description="올려 보기에서 고르는 색이에요. 색 번호는 #a30f22 처럼 적어 주세요.">
        <RowsEditor rows={colors} noun="색" blank={(): Color => ({ id: newId(), name: '', hex: '#c9a7a7' })} onChange={(rows) => onChange({ colors: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1"><TextInput label="색 번호" value={row.hex} onChange={(hex) => change({ hex: hex.trim() })} /></div>
                <span aria-hidden="true" style={{ backgroundColor: row.hex }} className="h-11 w-8 rounded-[50%] ring-1 ring-foreground/10 ring-inset" />
              </div>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="디자인" description="위에 있는 것부터 보여요. 옆의 손은 올려 보기를 처음 열었을 때의 모습이에요.">
        <RowsEditor
          rows={designs}
          noun="디자인"
          blank={() => ({ id: newId(), name: '', line: '', pattern: 'solid' as Pattern, colorId: colors[0]?.id ?? '', groundId: null, shape: 'oval' as Shape, length: 'medium' as Length, serviceId: works[0]?.id ?? '', monthly: false, image: designs[0]?.image ?? salon.note.mobileImage })}
          onChange={(rows) => onChange({ designs: rows })}
        >
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} />
              <ImageField label="사진 (세로 4:5)" image={row.image} onChange={(image) => image && change({ image })} />
              {salon.hands[0] && colors.some(({ id }) => id === row.colorId) ? <HandStage hand={salon.hands[0]} coat={coatOf(salon, firstLook({ ...salon, designs: [row] }, row))} label="올려 본 모습" sizes="280px" className="aspect-[4/3] w-full max-w-64 rounded-lg" /> : null}
              <div className="sm:col-span-2"><PickKey label="그리는 방법" table={PATTERNS} value={row.pattern} onChange={(pattern) => change({ pattern })} /></div>
              <PickOne label="색" items={colors} value={row.colorId} onChange={(id) => id && change({ colorId: id })} />
              <PickOne label="바탕색 (바탕이 보이는 디자인만)" none items={colors} value={row.groundId} onChange={(groundId) => change({ groundId })} />
              <PickKey label="모양" table={SHAPES} value={row.shape} onChange={(shape) => change({ shape })} />
              <PickKey label="길이" table={LENGTHS} value={row.length} onChange={(length) => change({ length })} />
              <PickOne label="들어가는 시술" items={works.filter(({ name }) => name)} value={row.serviceId} onChange={(id) => id && change({ serviceId: id })} />
              <PickChips label="이달의 디자인" options={['첫 화면에 보이기', '목록에만']} value={row.monthly ? '첫 화면에 보이기' : '목록에만'} onChange={(label) => change({ monthly: label === '첫 화면에 보이기' })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
