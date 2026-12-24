import type { SalonView } from '@/lib/salon'

export interface SalonAPI {
  /** 매장 정보, 아티스트, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<SalonView>
}
