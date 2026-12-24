import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Services from '../../../src/services/app/page/services'

const meta = {
  id: 'app-services',
  title: '사용자/시술과 가격',
  component: Services,
  parameters: { nextjs: { navigation: { pathname: '/services' } } },
} satisfies Meta<typeof Services>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
