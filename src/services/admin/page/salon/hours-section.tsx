'use client'

import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import type { Salon } from '@/lib/salon'
import { AdminSection, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

type Hours = Salon['hours']

/** 매장이 여는 시간, 점심시간, 쉬는 날. 아티스트의 시간표는 이 안에서만 열린다. */
export function HoursSection({ hours, onChange }: { hours: Hours; onChange(change: Partial<Hours>): void }) {
  return (
    <AdminSection title="영업시간과 쉬는 날" description="영업시간 외에는 모든 아티스트의 예약을 마감합니다.">
      <ul className="divide-y divide-border border-y border-border">
        {[1, 2, 3, 4, 5, 6, 0].map((day) => {
          const hour = hours.week[day]
          const change = (next: Partial<typeof hour>) => onChange({ week: hours.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
          return (
            <li key={day} className="grid min-h-15 items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[5.5rem_1fr_7rem]">
              <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
              {hour.open ? (
                <>
                  <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                    <span aria-hidden="true">–</span>
                    <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                  </span>
                  <Label className="flex h-11 items-center gap-2 text-label"><Checkbox checked={hour.lunch} onCheckedChange={(lunch) => change({ lunch: lunch === true })} /> 점심시간</Label>
                </>
              ) : (
                <span className="text-label text-muted-foreground">휴무</span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="grid max-w-md grid-cols-2 gap-4">
        <TextField label="점심 시작"><TimePicker value={clock(hours.lunch.from)} onChange={(value) => onChange({ lunch: { ...hours.lunch, from: minuteOf(value) } })} className="h-11 bg-card" /></TextField>
        <TextField label="점심 끝"><TimePicker value={clock(hours.lunch.to)} onChange={(value) => onChange({ lunch: { ...hours.lunch, to: minuteOf(value) } })} className="h-11 bg-card" /></TextField>
      </div>
      <div>
        <p className="mb-1 text-label font-semibold">매장이 쉬는 날</p>
        <p className="mb-4 text-body-sm text-muted-foreground">해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-08처럼 적어 주세요.</p>
        <RowsEditor rows={hours.closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(closures) => onChange({ closures })}>
          {(row, change) => (
            <>
              <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
              <TextInput label="휴무 사유" value={row.name} onChange={(name) => change({ name })} />
            </>
          )}
        </RowsEditor>
      </div>
    </AdminSection>
  )
}

export function BookingSection({ booking, onChange }: { booking: Salon['booking']; onChange(change: Partial<Salon['booking']>): void }) {
  return (
    <AdminSection title="예약 받기">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput label="예약 시간 간격" unit="분" value={booking.step} helperText="30분 간격이면 10:00, 10:30, 11:00 순으로 표시합니다." onChange={(step) => onChange({ step })} />
        <NumberInput label="시술 뒤 정리 시간" unit="분" value={booking.buffer} helperText="정리 시간이 끝난 후부터 다음 예약을 받습니다." onChange={(buffer) => onChange({ buffer })} />
        <NumberInput label="최소 예약 준비 시간" unit="분" value={booking.lead} helperText="60분으로 설정하면 지금부터 한 시간 후에 시작하는 시술부터 예약할 수 있습니다." onChange={(lead) => onChange({ lead })} />
        <NumberInput label="예약 가능 기간" unit="달" value={booking.months} onChange={(months) => onChange({ months })} />
      </div>
    </AdminSection>
  )
}
