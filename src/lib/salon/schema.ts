import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-salon`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시간은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 손끝에 올려 보기의 네 가지. 디자인마다 기본값이 있고 손님이 하나씩 바꾼다. */
export const SHAPES = { round: '라운드', oval: '오벌', almond: '아몬드', square: '스퀘어' } as const
export const shapeSchema = z.enum(['round', 'oval', 'almond', 'square'])
export const LENGTHS = { short: '짧게', medium: '중간', long: '길게' } as const
export const lengthSchema = z.enum(['short', 'medium', 'long'])
/** 손톱 위에 그리는 방법. 그리는 코드는 `src/services/app/_components/nail-art.tsx` 에 있다. */
export const PATTERNS = {
  solid: '한 가지 색', syrup: '시럽', french: '프렌치', moon: '하프문', aura: '번진 가운데', magnet: '자석', chrome: '미러', pearl: '펄', dot: '점 하나', line: '세로선',
} as const
export const patternSchema = z.enum(['solid', 'syrup', 'french', 'moon', 'aura', 'magnet', 'chrome', 'pearl', 'dot', 'line'])
export const KINDS = { gel: '젤 컬러', art: '디자인', care: '케어', foot: '발', add: '추가 시술', consult: '방문 상담' } as const
export const kindSchema = z.enum(['gel', 'art', 'care', 'foot', 'add', 'consult'])
const price = z.number().int('가격은 원 단위로 입력해 주세요.').min(0, '가격은 0원 이상이어야 합니다.').max(10_000_000, '가격은 1,000만 원까지 입력할 수 있습니다.')

/** 시술 하나. 여러 개를 함께 고르면 시간과 값을 더해 한 예약으로 잡는다. '더하기'는 다른 시술에 붙일 때만 받는다. */
export const serviceSchema = z.object({
  id: itemId,
  name: text(20, '시술 이름'),
  kind: kindSchema,
  line: optional(60),
  minutes: length(10, 300, '소요 시간'),
  price,
})
/** 폴리시 색 하나. 올려 보기와 예약에 이름이 함께 나온다. */
export const colorSchema = z.object({
  id: itemId,
  name: text(12, '색 이름'),
  hex: z.string().regex(/^#[0-9a-f]{6}$/i, '색을 #a30f22 처럼 적어 주세요.'),
})
/** 디자인 하나. 사진은 완성한 모습이고, 나머지는 올려 보기를 여는 첫 모습이다. */
export const designSchema = z.object({
  id: itemId.regex(/^[a-z0-9-]+$/, '디자인 주소는 영어 소문자와 숫자로 적어 주세요.'),
  name: text(20, '디자인 이름'),
  line: text(80, '한 줄 설명'),
  pattern: patternSchema,
  /** 손님이 바꾸는 색 */
  colorId: itemId,
  /** 아래에 까는 색. 비우면 맑은 손톱색이다. 프렌치, 점, 선처럼 바탕이 보이는 디자인에만 쓴다. */
  groundId: itemId.nullable(),
  shape: shapeSchema,
  length: lengthSchema,
  serviceId: itemId,
  /** 이달의 디자인. 첫 화면에 먼저 보인다. */
  monthly: z.boolean(),
  /** 매장에서 공개 동의를 확인한 시술 사진만 실제 작업으로 표시한다. */
  original: z.boolean().optional(),
  aiExample: z.boolean().optional(),
  /** 세로 4:5 */
  image: imageSchema,
})
/** 사진 위의 손톱 하나. 자리와 크기는 사진 너비를 100 으로 본 값이라 화면 크기가 바뀌어도 어긋나지 않는다. */
export const nailSchema = z.object({
  /** 큐티클 가운데 */
  x: percent,
  y: z.number().min(0).max(200),
  width: z.number().min(2).max(30),
  /** 큐티클에서 손끝까지 */
  bed: z.number().min(2).max(40),
  /** 위를 0 으로 보고 오른쪽으로 기운 각도 */
  angle: z.number().min(-180).max(180),
})
/** 맨손톱 손 사진 한 장과 손톱 다섯 자리는 한 벌이다. 두 손은 이 한 벌을 거울처럼 뒤집어 보여 준다. */
export const handSchema = z.object({
  id: itemId,
  name: text(12, '피부 톤 이름'),
  /** 이 톤을 고르는 동그라미의 색 */
  hex: colorSchema.shape.hex,
  /** 세로 4:5, 손끝이 위로 가는 한 손 */
  image: imageSchema,
  nails: z.array(nailSchema).length(5, '손톱 다섯 개의 자리가 필요해요.'),
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '영업 종료 시간은 시작 시간보다 늦어야 합니다.')

/** 매장 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const salonSchema = z
  .object({
    /** 크게 쓰는 영어 이름. 로고 글자다. 첫 화면에서 split 번째 글자까지 타원 왼쪽, 나머지는 오른쪽에 선다. */
    name: text(12, '영어 이름'),
    split: z.number().int().min(1, '왼쪽에 한 글자는 있어야 해요.').max(11),
    koreanName: text(20, '한글 이름'),
    /** 넓은 화면은 가로 3:2, 휴대폰은 세로 2:3. 타원이 한가운데 있고 바탕은 화면의 우윳빛과 같아야 한다. */
    hero: z.object({ text: optional(60), image: imageSchema, mobileImage: imageSchema }),
    designs: z.array(designSchema).min(1, '디자인을 하나 넘게 적어 주세요.').max(60, '디자인은 예순 개까지 넣을 수 있어요.'),
    colors: z.array(colorSchema).min(1, '색을 하나 넘게 적어 주세요.').max(24, '색은 스물네 개까지 넣을 수 있어요.'),
    hands: z.array(handSchema).min(1, '손 사진을 하나 넘게 넣어 주세요.').max(6, '손 사진은 여섯 벌까지 넣을 수 있어요.'),
    services: z.array(serviceSchema).min(1, '시술을 하나 넘게 적어 주세요.').max(40, '시술은 마흔 개까지 넣을 수 있어요.'),
    /** 올려 보기에서 '길게'를 고르면 함께 담는 시술. 비우면 더하지 않는다. */
    extensionId: itemId.nullable(),
    /** 가격표 아래에 적는 말 */
    priceNote: optional(200),
    /** 가격 화면 맨 위의 사진. 가로 3:2 이고 왼쪽은 큰 글자가 놓이게 비어 있어야 한다. */
    priceImage: imageSchema,
    /** 홈 가운데의 큰 사진과 매장의 말. 가로 3:2 와 세로 4:5 */
    note: z.object({ title: text(60, '큰 글'), text: optional(200), image: imageSchema, mobileImage: imageSchema }),
    /** 오시는 길에 놓는 공간 사진. 모두 가로 3:2 */
    space: z.array(z.object({ name: text(20, '이름'), text: optional(120), image: imageSchema })).max(8, '여덟 장까지 넣을 수 있어요.'),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심 종료 시간은 시작 시간보다 늦어야 합니다.'),
    booking: z.object({
      step: length(10, 60, '예약 시간 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      map: imageSchema,
      mapUrl: link,
      x: percent,
      y: percent,
      image: imageSchema,
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      instagram: link,
    }),
  })
  .superRefine(({ name, split, services, designs, colors, hands, extensionId }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (split >= name.length) issue('name', '타원 오른쪽에도 글자가 하나는 있어야 해요.')
    for (const [path, noun, list] of [['services', '시술', services], ['colors', '색', colors], ['designs', '디자인', designs], ['hands', '손 사진', hands]] as const)
      if (new Set(list.map(({ id }) => id)).size !== list.length) issue(path, `주소가 같은 ${noun}이 있어요. 하나를 바꿔 주세요.`)
    const [works, tones] = [new Map(services.map((service) => [service.id, service])), new Set(colors.map(({ id }) => id))]
    if (extensionId && works.get(extensionId)?.kind !== 'add') issue('services', "'길게'에 연결할 시술은 '추가 시술'로 분류해 주세요.")
    if (services.filter(({ kind }) => kind === 'consult').length > 1) issue('services', '방문 상담은 한 종류만 등록할 수 있습니다.')
    for (const design of designs) {
      if (design.original && design.aiExample) issue('designs', 'AI 예시는 시술 사진으로 등록할 수 없습니다.')
      const kind = works.get(design.serviceId)?.kind
      if (!kind || kind === 'add' || kind === 'consult') issue('designs', `‘${design.name}’에 들어가는 시술을 다시 골라 주세요.`)
      if (!tones.has(design.colorId) || (design.groundId && !tones.has(design.groundId))) issue('designs', `‘${design.name}’에 지운 색이 남아 있어요. 다시 골라 주세요.`)
    }
  })

/** 아티스트 한 명. 일하는 시간은 표의 칸으로, 소개는 JSON 으로 저장한다. */
export const anonymousReview = (body: string) => !/[\p{N}@＠]|https?:|www\.|카톡|카카오톡|인스타|[가-힣]{2,4}\s*님|[a-z]+\.[a-z]{2,}/iu.test(body)
export const artistSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  /** 이름 옆에 보이는 대표 디자인 */
  designId: itemId.nullable(),
  portrait: imageSchema.nullable().optional(),
  portfolioIds: z.array(itemId).max(60).optional(),
  reviews: z.array(z.object({
    bookingCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4}-?[A-Z0-9]{4}$/, '후기에 방문 완료한 예약번호를 입력해 주세요.').transform((code) => code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code),
    body: text(250, '후기').refine(anonymousReview, '후기에서 숫자, 연락처, 주소와 계정 정보를 빼 주세요.'),
    approved: z.boolean().refine(value => value, '개인정보를 지우고 고객의 공개 동의를 확인해 주세요.'),
  })).max(12, '후기는 열두 개까지 등록할 수 있습니다.').optional(),
  /** 하는 시술 */
  serviceIds: z.array(itemId).min(1, '하는 시술을 하나 넘게 골라 주세요.').max(40),
  /** 일요일부터 토요일까지 일하는 시간. 매장이 쉬는 날은 매장 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '근무 종료 시간은 시작 시간보다 늦어야 합니다.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '방문 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  artistId: z.string().min(1).max(60),
  referenceId: itemId.optional(),
  /** 디자인으로 골랐으면 손끝에 올려 본 그대로. 시술로만 골랐으면 null */
  look: z.object({ designId: itemId, colorId: itemId, shape: shapeSchema, length: lengthSchema }).nullable(),
  /** 디자인으로 골랐으면 '더하기' 시술만, 아니면 고른 시술 전부 */
  serviceIds: z.array(itemId).max(5, '한 번에 다섯 가지까지 받을 수 있어요.'),
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 고객이 본 시간과 값. 그 사이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  price: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
