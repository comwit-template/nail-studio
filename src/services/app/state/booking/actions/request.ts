import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { sampleSite } from '@/lib/site-mode'
import { popup } from '@/lib/popup'
import type { Booking, BookingInput } from '@/lib/salon'
import { bookingApi } from '../../source'
import { booking } from '../model'
import type { BookingActions } from '../types'

const reason = (error: unknown) => (error instanceof Error ? error.message : '문제가 생겼어요. 다시 시도해 주세요.')

export const requestActions = action<BookingActions>(({ state }) => {
  class RequestActions {
    private model = state(booking)

    async request(input: BookingInput) {
      const done = await this.run(async () => {
        this.model.shown = await bookingApi.create(input)
        return true
      })
      // 막 신청한 시각이 달력에 바로 찬 것으로 보이게 하고, 거절됐다면 그 사이 바뀐 모습을 보여 준다.
      await Promise.all([this.model.calendar.refetch(), this.model.recent.refetch()])
      return done ?? false
    }

    async find(code: string, phone: string) {
      const found = await this.run(() => bookingApi.find(code, phone))
      if (found) this.model.shown = found
      return Boolean(found)
    }

    show(next: Booking | null) {
      this.model.shown = next
    }

    async cancel({ code, phone }: Booking) {
      const ok = await popup.confirm({
        title: sampleSite ? '저장한 예약을 취소할까요?' : '예약 신청을 취소할까요?',
        description: sampleSite ? '이 브라우저에 저장한 내역에 취소로 표시합니다.' : '취소 후에는 다른 고객이 같은 시간을 예약할 수 있습니다.',
        confirmText: sampleSite ? '저장한 예약 취소' : '신청 취소',
        cancelText: '예약 유지',
        destructive: true,
      })
      if (!ok) return
      await this.run(async () => {
        this.model.shown = await bookingApi.cancel(code, phone)
      })
      await Promise.all([this.model.calendar.refetch(), this.model.recent.refetch()])
    }

    private async run<T>(work: () => Promise<T>): Promise<T | null> {
      if (this.model.busy) return null
      this.model.busy = true
      try {
        return await work()
      } catch (error) {
        toast.error(reason(error))
        return null
      } finally {
        this.model.busy = false
      }
    }
  }
  return new RequestActions()
})
