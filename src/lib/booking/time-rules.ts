import { addDays, addMonths, monthDays, monthOf, weekday, type Day } from './day'
import { ratesOn, type Rate } from './rates'
import type { Minute, Now, Span } from './time'

/**
 * 시간으로 받는 예약의 규칙. 화면, 견본, 서버가 모두 이 파일로 판단한다.
 *
 *   여는 시간 = 사람이 일하는 시간 ∩ 가게가 여는 시간 − 점심시간 − 쉬는 날
 *   고를 수 있는 시각 = 여는 시간 안에서 끝까지 비어 있는 시작 시각
 */
export type WeekHour = { open: boolean; opensAt: Minute; closesAt: Minute; lunch: boolean }
export type OpeningHours = {
  /** 일요일부터 토요일까지 일곱 줄 */
  week: WeekHour[]
  lunch: { from: Minute; to: Minute }
  /** 'MM-DD' 는 해마다, 'YYYY-MM-DD' 는 그날만 쉰다. */
  closures: { day: string; name: string }[]
}
export type TimeRule = {
  /** 시각을 몇 분마다 보여 줄지 */
  step: number
  /** 끝나고 다음 사람을 받기 전까지 비우는 시간 */
  buffer: number
  /** 지금부터 적어도 몇 분 뒤부터 받을지 */
  lead: number
  /** 몇 달 뒤까지 받을지 */
  months: number
}
/** 한 사람의 하루. windows 는 일하는 시간, busy 는 이미 찬 시간. 누가 예약했는지는 담지 않는다. */
export type DaySheet = { day: Day; windows: Span[]; busy: Span[] }
/** open 은 고를 시각이 있음, full 은 일하지만 다 참(마감), closed 는 일하는 사람이 없음(휴무). */
export type DayState = 'open' | 'full' | 'closed'

const cross = (all: Span[], [from, to]: Span): Span[] =>
  all.flatMap(([a, b]) => (Math.max(a, from) < Math.min(b, to) ? [[Math.max(a, from), Math.min(b, to)] as Span] : []))
const without = (all: Span[], [from, to]: Span): Span[] => [...cross(all, [0, from]), ...cross(all, [to, 1440])].sort(([a], [b]) => a - b)
const overlaps = ([a, b]: Span, [c, d]: Span) => a < d && c < b

/** 그날 쉬는 까닭. 쉬지 않으면 null */
export const closureOn = ({ closures }: Pick<OpeningHours, 'closures'>, day: Day): string | null =>
  closures.find((closure) => closure.day === day || closure.day === day.slice(5))?.name ?? null

/** 가게가 여는 시간. 점심시간이 있으면 둘로 나뉜다. */
export function openSpans(hours: OpeningHours, day: Day): Span[] {
  const { open, opensAt, closesAt, lunch } = hours.week[weekday(day)]
  if (!open || closureOn(hours, day) !== null) return []
  const whole: Span[] = [[opensAt, closesAt]]
  return lunch ? without(whole, [hours.lunch.from, hours.lunch.to]) : whole
}

/** 한 사람이 그날 일하는 시간 */
export function workSpans(hours: OpeningHours, rates: Rate[], day: Day): Span[] {
  const open = openSpans(hours, day)
  return ratesOn(rates, day)
    .filter((rate) => rate.open)
    .flatMap((rate) => cross(open, [rate.opensAt, rate.closesAt]))
    .sort(([a], [b]) => a - b)
}

/** 10분 칸을 이어진 시간으로 묶는다. [600, 610, 620, 700] → [[600, 630], [700, 710]] */
export function joinSlots(slots: Minute[], size = 10): Span[] {
  const spans: Span[] = []
  for (const slot of [...slots].sort((a, b) => a - b)) {
    const last = spans.at(-1)
    if (last && last[1] >= slot) last[1] = Math.max(last[1], slot + size)
    else spans.push([slot, slot + size])
  }
  return spans
}

/**
 * 그날 고를 수 있는 시작 시각. minutes 는 걸리는 시간이다.
 * 시술은 점심이나 마감 전에 끝나야 한다. 정리 시간은 다음 예약과만 겹치지 않으면 된다.
 */
export function startsOn(sheet: DaySheet, minutes: number, rule: TimeRule, now: Now): Minute[] {
  if (sheet.day < now.day) return []
  const earliest = sheet.day === now.day ? now.minute + rule.lead : 0
  return sheet.windows.flatMap(([from, to]) => {
    const starts: Minute[] = []
    for (let start = from; start + minutes <= to; start += rule.step)
      if (start >= earliest && !sheet.busy.some((span) => overlaps(span, [start, start + minutes + rule.buffer]))) starts.push(start)
    return starts
  })
}

/** 이 시각에 시작할 수 없으면 까닭을, 있으면 null 을 준다. 서버가 저장하기 전에 본다. */
export function startProblem(sheet: DaySheet | undefined, start: Minute, minutes: number, rule: TimeRule, now: Now): string | null {
  if (!sheet) return '아직 예약을 받지 않는 날이에요.'
  if (sheet.day < now.day || (sheet.day === now.day && start < now.minute + rule.lead)) return '이미 지났거나 시작 시간이 너무 가까운 예약입니다. 더 늦은 시간을 선택해 주세요.'
  if (!sheet.windows.length) return '시술이 없는 날이에요. 다른 날을 골라 주세요.'
  const window = sheet.windows.find(([from, to]) => from <= start && start < to)
  if (!window || start + minutes > window[1]) return '시술 시간에 맞지 않는 일정입니다. 다른 시간을 선택해 주세요.'
  if ((start - window[0]) % rule.step) return '예약 시간을 다시 선택해 주세요.'
  return startsOn(sheet, minutes, rule, now).includes(start) ? null : '해당 시간은 마감됐습니다. 다른 시간을 선택해 주세요.'
}

/**
 * 여러 사람의 같은 날을 한 말로 줄인다. 첫 화면과 예약 달력이 반드시 이 함수를 함께 쓴다.
 * minutes 에는 가장 짧은 일의 시간을 넣는다. 그것조차 받을 수 없어야 마감이다.
 */
export function dayState(sheets: DaySheet[], minutes: number, rule: TimeRule, now: Now): DayState {
  if (!sheets.some(({ windows }) => windows.length)) return 'closed'
  return sheets.some((sheet) => startsOn(sheet, minutes, rule, now).length) ? 'open' : 'full'
}

/** 예약을 받는 마지막 날의 다음 날. 오늘이 24일이고 두 달이면 두 달 뒤 25일. */
export function bookableUntil(today: Day, months: number): Day {
  const days = monthDays(addMonths(monthOf(today), months))
  return addDays(days[Math.min(Number(today.slice(8)), days.length) - 1], 1)
}
