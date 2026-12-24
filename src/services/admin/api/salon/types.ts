import type { QuestionInput, Salon } from '@/lib/salon'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type SalonContent = { salon: Salon; questions: EditedQuestion[] }

export interface AdminSalonAPI {
  find: () => Promise<SalonContent>
  save: (content: SalonContent) => Promise<void>
}
