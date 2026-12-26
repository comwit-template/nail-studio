import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Artists from '../../../src/services/app/page/artists'

const meta = {
  id: 'app-artists',
  title: '사용자/아티스트',
  component: Artists,
  parameters: { nextjs: { navigation: { pathname: '/artists' } } },
} satisfies Meta<typeof Artists>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
