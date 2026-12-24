import { sampleData } from '@/lib/sample-salon'
import type { Design, Kind } from '@/lib/salon'

/** 예약 규칙 테스트가 쓰는 매장. 견본을 우리 매장으로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const service = (id: string, kind: Kind, minutes: number, price: number) => ({ id, name: id, kind, line: '', minutes, price })
const design = (id: string, name: string, serviceId: string): Design => ({
  id, name, line: name, pattern: 'solid', colorId: 'red', groundId: null, shape: 'oval', length: 'medium', serviceId, monthly: false, image: sampleData.salon.designs[0].image,
})
const artist = (slug: string, name: string, from: number, to: number, serviceIds: string[]): (typeof sampleData.artists)[number] => ({
  slug,
  name,
  role: '아티스트',
  line: name,
  designId: null,
  serviceIds,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
/**
 * 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일, 나는 오후만 본다. 긴 시술과 연장은 가만 맡는다.
 * '물결'은 긴 시술을 쓰는 디자인이고, 길게 하면 연장 20분이 붙는다.
 */
export const salonFixture: typeof sampleData = {
  salon: {
    ...sampleData.salon,
    services: [service('짧은 시술', 'care', 20, 10_000), service('긴 시술', 'art', 60, 50_000), service('연장', 'add', 20, 30_000), service('제거', 'add', 10, 5_000)],
    colors: [{ id: 'red', name: '빨강', hex: '#aa0000' }, { id: 'blue', name: '파랑', hex: '#0000aa' }],
    designs: [design('plain', '단정', '짧은 시술'), design('ripple', '물결', '긴 시술')],
    extensionId: '연장',
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  },
  artists: [artist('ga', '가선생', 9, 18, ['짧은 시술', '긴 시술', '연장', '제거']), artist('na', '나선생', 14, 18, ['짧은 시술', '제거'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true },
    { id: 'history', label: '최근에 한 것', kind: 'text', options: [], required: false },
  ],
}
