import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { ArtistInput } from '@/lib/salon'
import { adminArtist } from '@/services/admin/api/artist'
import { toastError } from '../../reason'
import { artist } from '../model'
import type { AdminArtistActions } from '../types'

export const manageActions = action<AdminArtistActions>(({ state }) => {
  class ManageActions {
    private model = state(artist)

    async save(id: string | null, input: ArtistInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminArtist.save(id, input)
        await this.model.artists.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminArtist.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.artists.refetch()
    }
  }
  return new ManageActions()
})
