import { addDays, daysBetween, openSpans, weekday, type Day, type Minute, type OpeningHours, type Span } from '@/lib/booking'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 날짜로 계산한 무늬라서 언제 열어도 빈 시각과 찬 시각이 섞여 있고,
 * 같은 날은 내일 다시 봐도 같은 모습이다. 한 주에 하루는 모두 찬 날(마감)이 있다.
 */
const MONDAY = '2024-01-01'
/** 다 차는 요일. 다섯 주마다 되풀이한다. 1 은 월요일. */
const FULL = [6, 5, 7, 6, 3]
const LENGTHS = [60, 90, 60, 150, 210, 60]

/** 0 이상 1 미만. 같은 값을 넣으면 늘 같다. */
function pattern(...seeds: number[]): number {
  let hash = 2166136261
  for (const seed of seeds) hash = Math.imul(hash ^ (seed + 0x9e37), 16777619)
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296
}

/** 그 주에 다 차는 날. 쉬는 날과 겹치면 하루 앞당긴다. */
export function fullDay(hours: OpeningHours, day: Day): Day {
  const monday = addDays(day, -((weekday(day) + 6) % 7))
  let full = addDays(monday, FULL[(((daysBetween(MONDAY, monday) / 7) % 5) + 5) % 5] - 1)
  while (full > monday && !openSpans(hours, full).length) full = addDays(full, -1)
  return full
}

export type SampleVisit = { start: Minute; minutes: number }

/** 한 사람의 하루에 잡힌 견본 예약 */
export function sampleVisits(hours: OpeningHours, artistIndex: number, day: Day, windows: Span[]): SampleVisit[] {
  const number = daysBetween(MONDAY, day)
  const full = day === fullDay(hours, day)
  return windows.flatMap(([from, to]) => {
    const visits: SampleVisit[] = []
    for (let start = from; start < to; ) {
      const taken = full || pattern(number, artistIndex, start) < 0.14
      const minutes = Math.min(LENGTHS[Math.floor(pattern(start, number, artistIndex) * LENGTHS.length)], to - start)
      if (taken) visits.push({ start, minutes })
      // 다 찬 날은 틈 없이 잇는다. 시각 간격이나 시술 길이를 바꿔도 마감으로 남는다.
      start += full ? minutes : taken ? Math.ceil(minutes / 30) * 30 : 30
    }
    return visits
  })
}
