import type { ImageAsset } from '@/lib/image'
import type { Artist, ArtistInput, Design, Nail, QuestionInput, Salon } from '@/lib/salon'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. 자리마다 비율이 정해져 있다. */
const photo = (width: number, height: number) => (name: string): ImageAsset => ({ url: `/salon/${name}.webp`, width, height, thumb: `/salon/${name}-s.webp` })
const wide = photo(1536, 1024)
/** 세로 4:5. 디자인, 올려 보기의 손 */
const card = photo(1024, 1280)
/** 세로 2:3. 휴대폰 첫 화면 */
const phone = photo(1024, 1536)
const at = (hour: number, minute = 0) => hour * 60 + minute

const design = (id: string, name: string, line: string, look: Pick<Design, 'pattern' | 'colorId' | 'shape' | 'length' | 'serviceId'> & Partial<Pick<Design, 'groundId' | 'monthly'>>): Design => ({
  id, name, line, aiExample: true, groundId: null, monthly: false, ...look, image: card(id),
})
/** 손 사진 한 장의 손톱 다섯 자리. 엄지부터 새끼까지, 사진 너비를 100 으로 본다. */
const nails = (...list: [x: number, y: number, width: number, bed: number, angle: number][]): Nail[] => list.map(([x, y, width, bed, angle]) => ({ x, y, width, bed, angle }))

export const salon: Salon = {
  name: 'OVALE',
  split: 3,
  koreanName: '오발레',
  hero: { text: '', image: wide('hero'), mobileImage: phone('hero-m') },
  designs: [
    design('cherry', '체리', '두 번 바르면 손톱이 비치지 않는 선명한 레드예요.', { pattern: 'solid', colorId: 'cherry', shape: 'oval', length: 'medium', serviceId: 'color', monthly: true }),
    design('magnet', '라일락 자석젤', '손을 기울이면 빛의 각도에 따라 자석젤의 광택이 달라져요.', { pattern: 'magnet', colorId: 'lilac', shape: 'almond', length: 'long', serviceId: 'effect', monthly: true }),
    design('whiteline', '화이트 프렌치', '손톱 끝을 따라 흰 선을 얇게 그려요.', { pattern: 'french', colorId: 'milk', shape: 'almond', length: 'medium', serviceId: 'line', monthly: true }),
    design('aura', '번진 체리', '우윳빛 가운데에 붉은 기를 둥글게 퍼뜨려요.', { pattern: 'aura', colorId: 'cherry', groundId: 'milk', shape: 'oval', length: 'medium', serviceId: 'effect', monthly: true }),
    design('milk', '우유 시럽', '맨손톱이 살짝 비치는 뽀얀 색이에요.', { pattern: 'syrup', colorId: 'milk', shape: 'round', length: 'short', serviceId: 'color' }),
    design('mirror', '실버 미러', '파우더를 문질러 거울처럼 비치게 해요.', { pattern: 'chrome', colorId: 'silver', shape: 'almond', length: 'medium', serviceId: 'effect' }),
    design('cherryline', '체리 프렌치', '짧고 반듯한 끝에 붉은 선을 그려요.', { pattern: 'french', colorId: 'cherry', shape: 'square', length: 'short', serviceId: 'line' }),
    design('moon', '하프문', '뿌리의 반달만 비우고 짙은 자두색을 채워요.', { pattern: 'moon', colorId: 'plum', shape: 'oval', length: 'medium', serviceId: 'line' }),
    design('dot', '점 하나', '맑은 손톱 뿌리에 붉은 점을 하나만 찍어요.', { pattern: 'dot', colorId: 'cherry', shape: 'round', length: 'short', serviceId: 'line' }),
    design('silverline', '은실', '라일락 그레이 위에 은색 선을 길게 내려요.', { pattern: 'line', colorId: 'silver', groundId: 'lilac', shape: 'square', length: 'medium', serviceId: 'line' }),
    design('ink', '검은 체리', '빛을 받으면 붉은 기가 도는 짙은 체리색이에요.', { pattern: 'solid', colorId: 'ink', shape: 'square', length: 'short', serviceId: 'color' }),
    design('pearl', '조개 속', '우윳빛 위에 조개 안쪽 같은 은은한 광을 얹어요.', { pattern: 'pearl', colorId: 'milk', shape: 'almond', length: 'long', serviceId: 'effect' }),
  ],
  colors: [
    { id: 'cherry', name: '체리', hex: '#a50d20' },
    { id: 'ink', name: '검은 체리', hex: '#2b0a12' },
    { id: 'plum', name: '자두', hex: '#4b1c33' },
    { id: 'rose', name: '마른 장미', hex: '#b56d70' },
    { id: 'peach', name: '복숭아', hex: '#e2a794' },
    { id: 'milk', name: '우유', hex: '#f4eeeb' },
    { id: 'lilac', name: '라일락 그레이', hex: '#a79fb4' },
    { id: 'silver', name: '은', hex: '#c5c6cc' },
    { id: 'sage', name: '세이지', hex: '#98a18d' },
    { id: 'cocoa', name: '코코아', hex: '#5d3c35' },
  ],
  hands: [
    { id: 'light', name: '밝은 톤', hex: '#e8c4ae', image: card('hand-light'), nails: nails([84.2, 64.7, 7.5, 8.5, 29], [64.3, 23.6, 6, 6.8, 1], [47, 16.9, 6.4, 7.7, 0], [32.9, 22.9, 5.9, 7, -1], [17.7, 37.4, 4.8, 5.8, -3]) },
    { id: 'tan', name: '중간 톤', hex: '#c1906c', image: card('hand-tan'), nails: nails([84.2, 64.7, 7.5, 8.5, 29], [64.3, 23.6, 6, 6.8, 1], [47, 16.9, 6.4, 7.7, 0], [32.9, 22.9, 5.9, 7, -1], [17.7, 37.4, 4.8, 5.8, -3]) },
    { id: 'deep', name: '깊은 톤', hex: '#75482f', image: card('hand-deep'), nails: nails([84.2, 64.7, 7.5, 8.5, 29], [64.3, 23.6, 6, 6.8, 1], [47, 16.9, 6.4, 7.7, 0], [32.9, 22.9, 5.9, 7, -1], [17.7, 37.4, 4.8, 5.8, -3]) },
  ],
  services: [
    { id: 'color', name: '원 컬러 젤', kind: 'gel', line: '손톱 정리, 젤 컬러 1색', minutes: 60, price: 55_000 },
    { id: 'line', name: '라인 아트', kind: 'art', line: '프렌치, 하프문, 점, 선', minutes: 80, price: 70_000 },
    { id: 'effect', name: '글로우 아트', kind: 'art', line: '자석, 미러, 펄, 번짐', minutes: 90, price: 79_000 },
    { id: 'care', name: '손 기본 케어', kind: 'care', line: '손톱 모양 다듬기, 큐티클 정리', minutes: 40, price: 30_000 },
    { id: 'handcare', name: '손 스크럽과 팩', kind: 'care', line: '손 기본 케어, 스크럽, 팩', minutes: 60, price: 45_000 },
    { id: 'foot', name: '발 기본 케어', kind: 'foot', line: '발톱 모양 다듬기, 큐티클 정리', minutes: 50, price: 42_000 },
    { id: 'footcolor', name: '발 원 컬러 젤', kind: 'foot', line: '발 기본 케어, 젤 컬러 1색', minutes: 80, price: 72_000 },
    { id: 'extend', name: '팁 연장', kind: 'add', line: '손톱 10개 기준', minutes: 40, price: 40_000 },
    { id: 'remove', name: '젤 제거', kind: 'add', line: '', minutes: 20, price: 10_000 },
    { id: 'consult', name: '디자인 상담', kind: 'consult', line: '매장에서 색과 디자인 상담만 진행합니다. 시술은 별도 예약입니다.', minutes: 20, price: 0 },
    { id: 'stone', name: '스톤과 파츠', kind: 'add', line: '양손 합계 최대 10개', minutes: 20, price: 15_000 },
  ],
  extensionId: 'extend',
  priceNote: '손발톱 상태에 따라 비용이 달라지면 시술 전에 안내합니다.',
  priceImage: wide('polish'),
  note: {
    title: '한 명의 아티스트가 처음부터 끝까지 시술합니다',
    text: '매장 조명과 자연광에서 젤 색상을 비교해 고르실 수 있습니다.',
    image: wide('bench'),
    mobileImage: card('bench-m'),
  },
  space: [{ name: '시술 공간', text: '', image: wide('room') }],
  hours: {
    week: [
      { open: true, opensAt: at(11), closesAt: at(19), lunch: false },
      { open: false, opensAt: at(11), closesAt: at(20), lunch: false },
      ...Array.from({ length: 4 }, () => ({ open: true, opensAt: at(11), closesAt: at(21), lunch: false })),
      { open: true, opensAt: at(10), closesAt: at(20), lunch: false },
    ],
    lunch: { from: at(13), to: at(14) },
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  guides: [
    { title: '기존 젤 제거', text: '기존 젤을 제거하는 시간과 비용은 별도입니다. 예약할 때 ‘젤 제거’를 추가해 주세요.' },
    { title: '손톱·피부 상태', text: '손톱 주변에 붓기나 상처가 있다면 방문 전에 매장으로 문의해 주세요.' },
    { title: '예약 시간 변경', text: '15분 이상 늦을 것 같다면 매장으로 전화해 주세요. 변경 가능한 시간을 안내해 드립니다.' },
  ],
  location: {
    address: '○○시 ○○구 타원길 8, 2층 (견본 주소)',
    map: wide('map'),
    mapUrl: '',
    x: 52,
    y: 44,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 3번 출구에서 도보로 약 4분 거리입니다. 첫 번째 골목에서 왼쪽으로 들어오세요.' },
      { title: '주차', text: '건물 뒤에 한 대만 주차할 수 있습니다. 주차가 필요하면 예약 시 요청사항에 남겨 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', instagram: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 매장이 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): ArtistInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(11), closesAt: days[index]?.[1] ?? at(20) }))
const [day, late, saturday, sunday]: [number, number][] = [[at(11), at(20)], [at(13), at(21)], [at(10), at(20)], [at(11), at(19)]]

export const artists: (ArtistInput & Pick<Artist, 'slug'>)[] = [
  {
    slug: 'han',
    name: '한이재',
    role: '원장',
    line: '라인 아트 · 프렌치 네일 · 팁 연장',
    designId: 'whiteline',
    portfolioIds: ['cherryline', 'moon', 'silverline'],
    serviceIds: ['consult', 'color', 'line', 'effect', 'care', 'handcare', 'extend', 'remove', 'stone'],
    week: week({ 2: day, 3: day, 5: day, 6: saturday }),
    active: true,
  },
  {
    slug: 'seo',
    name: '서로아',
    role: '아티스트',
    line: '자석젤 · 미러 네일 · 페디큐어',
    designId: 'magnet',
    portfolioIds: ['mirror', 'aura', 'pearl'],
    serviceIds: ['consult', 'color', 'line', 'effect', 'care', 'foot', 'footcolor', 'extend', 'remove', 'stone'],
    week: week({ 2: late, 4: late, 5: late, 6: saturday, 0: sunday }),
    active: true,
  },
  {
    slug: 'yun',
    name: '윤단',
    role: '아티스트',
    line: '원 컬러 젤 · 손발 케어 · 페디큐어',
    designId: 'ink',
    portfolioIds: ['cherry', 'milk', 'dot'],
    serviceIds: ['consult', 'color', 'line', 'care', 'handcare', 'foot', 'footcolor', 'remove', 'stone'],
    week: week({ 3: day, 4: day, 5: late, 6: saturday, 0: sunday }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '오발레는 처음이세요?', kind: 'choice', options: ['처음이에요', '방문한 적 있어요'], required: true },
]
