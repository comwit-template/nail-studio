import type { Length, Nail, Shape } from '@/lib/salon'

/** 손끝 밖으로 나오는 길이. 손톱 바닥(bed)에 곱한다. */
const REACH: Record<Length, number> = { short: 0.06, medium: 0.42, long: 0.86 }
/** 모양이 좁아지기 시작하는 곳에서 끝까지의 길이. 손톱 너비에 곱한다. 아몬드는 짧게 해도 끝이 모일 만큼은 나와야 한다. */
const TIP: Record<Shape, { height: number; least: number }> = {
  round: { height: 0.46, least: 0.06 },
  oval: { height: 0.78, least: 0.14 },
  almond: { height: 1.2, least: 0.34 },
  square: { height: 0.16, least: 0.04 },
}
const n = (value: number) => Math.round(value * 1000) / 1000

/** 큐티클 가운데를 0,0 으로, 손끝 쪽을 위로 두고 손톱 하나의 윤곽을 그린다. */
export function nailOutline({ width, bed }: Pick<Nail, 'width' | 'bed'>, shape: Shape, length: Length): { path: string; height: number } {
  const half = width / 2
  const height = bed * (1 + Math.max(REACH[length], TIP[shape].least))
  const from = -Math.max(height - TIP[shape].height * width, bed * 0.42)
  const top = -height
  // 뿌리는 늘 둥근 반달이고, 옆선은 끝으로 가며 아주 조금 좁아진다.
  const root = `M ${n(-half * 0.97)} ${n(-width * 0.36)} C ${n(-half * 0.95)} ${n(-width * 0.1)} ${n(-half * 0.55)} 0 0 0 C ${n(half * 0.55)} 0 ${n(half * 0.95)} ${n(-width * 0.1)} ${n(half * 0.97)} ${n(-width * 0.36)}`
  const rise = from - top
  const tips: Record<Shape, string> = {
    round: `C ${n(half)} ${n(top + rise * 0.36)} ${n(half * 0.62)} ${n(top)} 0 ${n(top)} C ${n(-half * 0.62)} ${n(top)} ${n(-half)} ${n(top + rise * 0.36)} ${n(-half)} ${n(from)}`,
    oval: `C ${n(half)} ${n(top + rise * 0.42)} ${n(half * 0.56)} ${n(top)} 0 ${n(top)} C ${n(-half * 0.56)} ${n(top)} ${n(-half)} ${n(top + rise * 0.42)} ${n(-half)} ${n(from)}`,
    almond: `C ${n(half)} ${n(top + rise * 0.56)} ${n(half * 0.4)} ${n(top)} 0 ${n(top)} C ${n(-half * 0.4)} ${n(top)} ${n(-half)} ${n(top + rise * 0.56)} ${n(-half)} ${n(from)}`,
    square: `L ${n(half * 0.99)} ${n(top + rise * 0.75)} C ${n(half * 0.98)} ${n(top + rise * 0.18)} ${n(half * 0.86)} ${n(top + rise * 0.05)} ${n(half * 0.7)} ${n(top + rise * 0.03)} Q 0 ${n(top - rise * 0.12)} ${n(-half * 0.7)} ${n(top + rise * 0.03)} C ${n(-half * 0.86)} ${n(top + rise * 0.05)} ${n(-half * 0.98)} ${n(top + rise * 0.18)} ${n(-half * 0.99)} ${n(top + rise * 0.75)}`,
  }
  return { path: `${root} L ${n(half)} ${n(from)} ${tips[shape]} Z`, height }
}
