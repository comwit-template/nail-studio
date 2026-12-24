import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminArtists from '../../../src/services/admin/page/artists'

const meta = {
  id: 'admin-artists',
  title: '어드민/아티스트와 시간표',
  component: AdminArtists,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.artists } } },
} satisfies Meta<typeof AdminArtists>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: / 고치기$/ })
    await userEvent.click(first)
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
