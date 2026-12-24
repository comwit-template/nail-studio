import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminSalon from '../../../src/services/admin/page/salon'

const meta = {
  id: 'admin-salon',
  title: '어드민/매장 정보',
  component: AdminSalon,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.salon } } },
} satisfies Meta<typeof AdminSalon>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
