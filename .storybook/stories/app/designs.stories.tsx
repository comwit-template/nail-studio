import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { userEvent, within } from 'storybook/test'
import Designs from '../../../src/services/app/page/designs'

const meta = {
  id: 'app-designs',
  title: '사용자/디자인',
  component: Designs,
  parameters: { nextjs: { navigation: { pathname: '/designs' } } },
} satisfies Meta<typeof Designs>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Filtered: Story = {
  name: '시술로 좁히기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: '라인 아트' }))
  },
}
