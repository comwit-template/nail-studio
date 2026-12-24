import type { Color, Hand, Length, Nail, Pattern, Shape } from '@/lib/salon'
import { nailOutline } from './nail-shape'

/** 디자인 하나를 그리는 데 필요한 것 */
export type Coat = { pattern: Pattern; color: Color; ground: Color | null; shape: Shape; length: Length }

/** 두 색을 섞는다. amount 가 1 이면 뒤의 색이다. */
function mix(from: string, to: string, amount: number): string {
  const [a, b] = [from, to].map((hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)))
  return `#${a.map((value, index) => Math.round(value + (b[index] - value) * amount).toString(16).padStart(2, '0')).join('')}`
}
const [WHITE, BLACK] = ['#ffffff', '#140a10']
/** 자석 젤의 어두운 쪽. 검정을 섞으면 색이 죽어 짙은 보라를 섞는다. */
const DEEP = '#2a1640'
/** 맑은 젤을 올린 맨손톱 */
const BARE = '#efcfc6'

type Stop = [at: number, color: string, opacity?: number]
const stops = (list: Stop[]) => list.map(([at, color, opacity]) => <stop key={at} offset={at} stopColor={color} stopOpacity={opacity} />)

/** 손 사진과 똑같은 자리에 겹치는 그림. 손톱 자리는 사진과 한 벌이라 화면 크기가 바뀌어도 어긋나지 않는다. */
export function NailArt({ id, hand, coat, className }: { id: string; hand: Hand; coat: Coat; className?: string }) {
  return (
    <svg viewBox={`0 0 100 ${(100 * hand.image.height) / hand.image.width}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" className={className}>
      {hand.nails.map((nail, index) => (
        <g key={index} transform={`translate(${nail.x} ${nail.y}) rotate(${nail.angle})`}>
          <OneNail id={`${id}-${index}`} nail={nail} coat={coat} />
        </g>
      ))}
    </svg>
  )
}

function OneNail({ id, nail, coat }: { id: string; nail: Pick<Nail, 'width' | 'bed'>; coat: Coat }) {
  const { pattern, color: { hex }, ground } = coat
  const { width } = nail
  const { path, height } = nailOutline(nail, coat.shape, coat.length)
  const box = { x: -width, y: -height - width, width: width * 2, height: height + width * 2 }
  const ref = (name: string) => `url(#${id}-${name})`
  /** 바탕이 보이는 디자인은 맑은 손톱이나 고른 바탕색 위에 그린다. */
  const under = ground ? <rect {...box} fill={ground.hex} /> : <rect {...box} fill={BARE} fillOpacity={0.86} />
  const line = Math.max(width * 0.13, height * 0.075)
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}><path d={path} /></clipPath>
        <filter id={`${id}-soft`} x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation={width * 0.035} /></filter>
        <filter id={`${id}-drop`} x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation={width * 0.07} /></filter>
        {/* 손톱이 둥글게 휘어 옆이 어두워진다. */}
        <linearGradient id={`${id}-bend`} x1="0" x2="1">{stops([[0, BLACK, 0.34], [0.13, BLACK, 0.1], [0.34, BLACK, 0], [0.68, BLACK, 0], [0.88, BLACK, 0.09], [1, BLACK, 0.3]])}</linearGradient>
        <linearGradient id={`${id}-rise`} x1="0" x2="0" y1="1" y2="0">{stops([[0, BLACK, 0.2], [0.1, BLACK, 0.03], [0.35, WHITE, 0.05], [0.72, WHITE, 0.1], [0.94, BLACK, 0], [1, BLACK, 0.14]])}</linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" x2="0" y1="0" y2="1">{stops([[0, WHITE, 0.9], [0.55, WHITE, 0.62], [1, WHITE, 0.12]])}</linearGradient>
        <Paint id={id} pattern={pattern} hex={hex} />
        {pattern === 'french' ? (
          <mask id={`${id}-tip`} maskUnits="userSpaceOnUse" {...box}><path d={path} fill="#fff" /><path d={path} fill="#000" transform={`translate(0 ${line}) scale(1.02 1)`} /></mask>
        ) : null}
        {pattern === 'moon' ? (
          <mask id={`${id}-moon`} maskUnits="userSpaceOnUse" {...box}><rect {...box} fill="#fff" /><ellipse cx="0" cy={-width * 0.02} rx={width * 0.36} ry={width * 0.4} fill="#000" /></mask>
        ) : null}
      </defs>
      <path d={path} fill="#2b1522" fillOpacity={0.42} filter={ref('drop')} transform={`translate(${width * 0.035} ${width * 0.05})`} />
      <g clipPath={ref('clip')}>
        {pattern === 'solid' ? <rect {...box} fill={hex} /> : null}
        {pattern === 'syrup' ? <><rect {...box} fill={mix(hex, BARE, 0.35)} fillOpacity={0.55} /><path d={path} fill={ref('paint')} /></> : null}
        {pattern === 'french' ? <>{under}<path d={path} fill={hex} mask={ref('tip')} /></> : null}
        {pattern === 'moon' ? <>{under}<rect {...box} fill={hex} mask={ref('moon')} /></> : null}
        {pattern === 'aura' ? <>{under}<ellipse cx="0" cy={-height * 0.52} rx={width * 0.47} ry={Math.min(height * 0.4, width * 0.72)} fill={ref('paint')} /></> : null}
        {pattern === 'magnet' || pattern === 'chrome' ? <path d={path} fill={ref('paint')} /> : null}
        {pattern === 'pearl' ? <><rect {...box} fill={hex} /><path d={path} fill={ref('paint')} /></> : null}
        {pattern === 'dot' ? <>{under}<circle cx="0" cy={-width * 0.24} r={width * 0.085} fill={hex} /></> : null}
        {pattern === 'line' ? <>{under}<rect x={-width * 0.022} y={-height * 1.1} width={width * 0.044} height={height * 1.2} fill={ref('paint')} /></> : null}
        <path d={path} fill={ref('bend')} />
        <path d={path} fill={ref('rise')} />
        {/* 앞에서 온 부드러운 빛이 젤 위에 맺힌 자리. 길고 또렷한 것 하나와 옅은 것 하나. */}
        <rect x={-width * 0.2} y={-height * 0.82} width={width * 0.15} height={height * 0.5} rx={width * 0.075} fill={ref('shine')} filter={ref('soft')} />
        <rect x={width * 0.24} y={-height * 0.7} width={width * 0.07} height={height * 0.46} rx={width * 0.035} fill="#fff" fillOpacity={0.24} filter={ref('soft')} />
        <path d={path} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={width * 0.045} filter={ref('soft')} />
      </g>
    </>
  )
}

/** 디자인마다 다른 물감 */
function Paint({ id, pattern, hex }: { id: string; pattern: Pattern; hex: string }) {
  const paint = `${id}-paint`
  if (pattern === 'syrup') return <linearGradient id={paint} x1="0" x2="0" y1="1" y2="0">{stops([[0, hex, 0.45], [0.5, hex, 0.66], [1, hex, 0.92]])}</linearGradient>
  if (pattern === 'aura') return <radialGradient id={paint}>{stops([[0, hex, 0.95], [0.35, hex, 0.72], [0.7, hex, 0.24], [1, hex, 0]])}</radialGradient>
  if (pattern === 'magnet')
    return <linearGradient id={paint} x1="0.1" y1="0.92" x2="0.9" y2="0.1">{stops([[0, mix(hex, DEEP, 0.5)], [0.3, mix(hex, DEEP, 0.24)], [0.42, mix(hex, WHITE, 0.3)], [0.5, mix(hex, WHITE, 0.82)], [0.58, mix(hex, WHITE, 0.3)], [0.72, mix(hex, DEEP, 0.2)], [1, mix(hex, DEEP, 0.46)]])}</linearGradient>
  if (pattern === 'chrome')
    return <linearGradient id={paint} x1="0" x2="1" y1="0.1" y2="0">{stops([[0, mix(hex, BLACK, 0.5)], [0.12, mix(hex, WHITE, 0.45)], [0.26, mix(hex, BLACK, 0.4)], [0.42, mix(hex, WHITE, 0.72)], [0.56, mix(hex, WHITE, 0.86)], [0.7, mix(hex, BLACK, 0.3)], [0.86, mix(hex, WHITE, 0.5)], [1, mix(hex, BLACK, 0.55)]])}</linearGradient>
  if (pattern === 'pearl')
    return <linearGradient id={paint} x1="0" x2="1" y1="0.9" y2="0.1">{stops([[0, '#e9c6d6', 0.6], [0.3, '#ffffff', 0.55], [0.52, '#c9d8ea', 0.6], [0.74, '#fff8ee', 0.6], [1, '#d3c1e2', 0.65]])}</linearGradient>
  if (pattern === 'line') return <linearGradient id={paint} x1="0" x2="0" y1="0" y2="1">{stops([[0, mix(hex, WHITE, 0.7)], [0.3, mix(hex, BLACK, 0.2)], [0.5, mix(hex, WHITE, 0.85)], [0.75, mix(hex, BLACK, 0.15)], [1, mix(hex, WHITE, 0.6)]])}</linearGradient>
  return null
}

/** 모양 고르기 단추에 쓰는 작은 손톱. 올려 보기와 같은 윤곽이다. */
export function NailIcon({ shape, length, className }: { shape: Shape; length: Length; className?: string }) {
  const { path } = nailOutline({ width: 10, bed: 11 }, shape, length)
  return <svg viewBox="-7 -22 14 23" aria-hidden="true" className={className}><path d={path} fill="currentColor" /></svg>
}
