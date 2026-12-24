import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { userEvent, within } from 'storybook/test'
import Try from '../../../src/services/app/page/try'

const at = (query: Record<string, string>) => ({ nextjs: { navigation: { pathname: '/try', query } } })
const meta = {
  id: 'app-try',
  title: '사용자/손끝에 올려 보기',
  component: Try,
  parameters: at({}),
} satisfies Meta<typeof Try>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Changed: Story = { name: '색과 모양을 바꿈', parameters: at({ design: 'magnet', color: 'plum', shape: 'square', length: 'short' }) }
export const BothHands: Story = {
  name: '두 손',
  parameters: at({ design: 'pearl' }),
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: '두 손 다 보기' }))
  },
}
