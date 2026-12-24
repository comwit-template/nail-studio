import { model, query } from '@comwit/state'
import type { Booking, VisitCalendar } from '@/lib/salon'
import { bookingApi, recentBookings } from '../source'
import type { BookingState } from './types'

export const booking = model<BookingState>({
  calendar: query<VisitCalendar | null>({ initialData: null, queryFn: () => bookingApi.calendar() }),
  recent: query<Booking[]>({ initialData: [], queryFn: recentBookings }),
  shown: null,
  busy: false,
})
