'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { artist } from './model'
import type { AdminArtistActions, AdminArtistState } from './types'

export const useAdminArtist = create<AdminArtistState, AdminArtistActions>(artist, { actions: [manageActions] })
