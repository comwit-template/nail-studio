import { fn } from 'storybook/test'
import type { AdminSalonAPI } from '../../../src/services/admin/api/salon'
import { data } from './admin-data'

export const adminSalon = {
  find: fn<AdminSalonAPI['find']>(async () => structuredClone(data.salon)),
  save: fn<AdminSalonAPI['save']>(async (content) => {
    data.salon = structuredClone(content)
  }),
} satisfies AdminSalonAPI
