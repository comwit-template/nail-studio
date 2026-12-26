import { sampleSite } from '@/lib/site-mode'

export const visitLabel = sampleSite ? '영업시간' : '오시는 길'
export const menu = [
  { href: '/artists', label: '아티스트' },
  { href: '/designs', label: '디자인' },
  { href: '/services', label: '시술과 가격' },
  { href: '/try', label: '미리보기' },
  { href: '/location', label: visitLabel },
]
