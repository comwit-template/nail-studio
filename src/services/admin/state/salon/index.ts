'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { salon } from './model'
import type { AdminSalonActions, AdminSalonState } from './types'

export const useAdminSalon = create<AdminSalonState, AdminSalonActions>(salon, { actions: [saveActions] })
