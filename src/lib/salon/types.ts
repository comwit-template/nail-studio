import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Salon = z.infer<typeof schema.salonSchema>
export type Service = z.infer<typeof schema.serviceSchema>
export type Design = z.infer<typeof schema.designSchema>
export type Color = z.infer<typeof schema.colorSchema>
export type Hand = z.infer<typeof schema.handSchema>
export type Nail = z.infer<typeof schema.nailSchema>
export type Pattern = z.infer<typeof schema.patternSchema>
export type Shape = z.infer<typeof schema.shapeSchema>
export type Length = z.infer<typeof schema.lengthSchema>
export type Kind = z.infer<typeof schema.kindSchema>
export type ArtistInput = z.infer<typeof schema.artistSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 아티스트 */
export type Artist = Omit<ArtistInput, 'active' | 'reviews'> & { id: string; slug: string; reviews?: { body: string }[] }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 아티스트 수가 적어 한 번에 읽는다. */
export type SalonView = { salon: Salon; artists: Artist[]; questions: Question[] }

/** 예약을 받는 날까지 아티스트마다의 하루. 누가 예약했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; artists: Record<string, DaySheet[]> }

export type Booking = {
  id: string
  code: string
  artistId: string
  artistName: string
  consultation?: boolean
  reference?: string
  /** 고른 디자인 이름. 시술로만 골랐으면 빈 글자다. */
  design: string
  /** 체리, 오벌, 중간. 손끝에 올려 본 색과 모양, 길이 */
  look: string
  services: string[]
  day: Day
  start: Minute
  /** 시술에 걸리는 시간. 정리 시간은 넣지 않는다. */
  minutes: number
  price: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
