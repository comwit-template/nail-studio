import { clockLabel, WEEKDAYS, type OpeningHours, type WeekHour } from '@/lib/booking'
import { cn } from '@/lib/utils'

const same = (a: WeekHour, b: WeekHour) => a.open === b.open && (!a.open || (a.opensAt === b.opensAt && a.closesAt === b.closesAt && a.lunch === b.lunch))
/** 월요일부터 일요일까지, 시간이 같은 요일을 한 줄로 묶는다. */
export function hourRows(week: WeekHour[]): { days: string; hour: WeekHour }[] {
  const rows: { days: number[]; hour: WeekHour }[] = []
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const row = rows.find(({ hour }) => same(hour, week[day]))
    if (row) row.days.push(day)
    else rows.push({ days: [day], hour: week[day] })
  }
  return rows.map(({ days, hour }) => ({ days: days.map((day) => WEEKDAYS[day]).join(' · '), hour }))
}

export function HoursTable({ hours, className }: { hours: OpeningHours; className?: string }) {
  return (
    <dl className={cn('border-t border-border text-body', className)}>
      {hourRows(hours.week).map(({ days, hour }) => (
        <div key={days} className="flex justify-between gap-4 border-b border-border py-3.5">
          <dt className="text-soft-foreground">{days}</dt>
          <dd className="text-right tabular-nums">
            {hour.open ? `${clockLabel(hour.opensAt)} – ${clockLabel(hour.closesAt)}` : '휴무'}
          </dd>
        </div>
      ))}
      {hours.week.some((hour) => hour.open && hour.lunch) ? (
        <div className="flex justify-between gap-4 border-b border-border py-3.5 text-muted-foreground">
          <dt>점심</dt>
          <dd className="tabular-nums">{clockLabel(hours.lunch.from)} – {clockLabel(hours.lunch.to)}</dd>
        </div>
      ) : null}
    </dl>
  )
}
