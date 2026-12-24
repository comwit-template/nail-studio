import { action } from '@comwit/state'
import { salon } from '../model'
import type { SalonActions } from '../types'

export const loadActions = action<SalonActions>(({ state }) => {
  class LoadActions {
    private model = state(salon)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
