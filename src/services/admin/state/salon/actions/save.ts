import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminSalon, type SalonContent } from '@/services/admin/api/salon'
import { toastError } from '../../reason'
import { salon } from '../model'
import type { AdminSalonActions } from '../types'

export const saveActions = action<AdminSalonActions>(({ state }) => {
  class SaveActions {
    private model = state(salon)

    async save(content: SalonContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminSalon.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
