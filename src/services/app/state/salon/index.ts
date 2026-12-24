'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { salon } from './model'
import type { SalonActions, SalonState } from './types'

export const useSalon = create<SalonState, SalonActions>(salon, { actions: [loadActions] })
