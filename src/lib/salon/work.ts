import { LENGTHS, SHAPES } from './schema'
import type { Artist, Booking, Color, Design, Length, Salon, Service, Shape } from './types'

/** 손끝에 올려 본 모습. 고른 그대로 예약에 담는다. */
export type Look = { design: Design; color: Color; shape: Shape; length: Length }
/** 주소와 예약에 담는 모양 */
export type LookPick = { designId: string; colorId: string; shape: Shape; length: Length }
/** 한 번에 받을 일. 디자인에서 왔든 시술을 직접 골랐든 이 모양 하나로 다룬다. */
export type Work = { reference?: Design; look: Look | null; services: Service[]; minutes: number; price: number }

export const lookOf = (salon: Salon, { designId, colorId, shape, length }: LookPick): Look | null => {
  const design = salon.designs.find(({ id }) => id === designId)
  const color = salon.colors.find(({ id }) => id === colorId)
  return design && color ? { design, color, shape, length } : null
}
/** 디자인을 처음 열었을 때의 모습 */
export const firstLook = (salon: Salon, design: Design): Look => lookOf(salon, { designId: design.id, colorId: design.colorId, shape: design.shape, length: design.length })!
export const pickOf = ({ design, color, shape, length }: Look): LookPick => ({ designId: design.id, colorId: color.id, shape, length })

/** 체리, 오벌, 중간 */
export const lookLabel = ({ color, shape, length }: Look): string => [color.name, SHAPES[shape], LENGTHS[length]].join(', ')

/** 예약에 남은 글로 그때의 모습을 다시 찾는다. 그 사이 디자인이나 색 이름이 바뀌었으면 null */
export function lookOfBooking(salon: Salon, { design, look }: Pick<Booking, 'design' | 'look'>): Look | null {
  const found = salon.designs.find(({ name }) => name === design)
  if (!found) return null
  for (const color of salon.colors)
    for (const shape of Object.keys(SHAPES) as Shape[])
      for (const length of Object.keys(LENGTHS) as Length[]) {
        const same = { design: found, color, shape, length }
        if (lookLabel(same) === look) return same
      }
  return null
}

/** 디자인에 붙일 수 있는 시술. 길이 때문에 저절로 붙는 것은 뺀다. */
export const addOns = (salon: Salon): Service[] => salon.services.filter(({ id, kind }) => kind === 'add' && id !== salon.extensionId)

/**
 * 고른 것의 시간과 값을 더한다. 받을 수 없는 조합이면 null. 화면과 서버가 함께 쓴다.
 * 디자인으로 고르면 그 디자인의 시술, '길게'에 붙는 시술, 더하기 시술만 담는다.
 */
export function workOf(salon: Salon, pick: { referenceId?: string; look: LookPick | null; serviceIds: string[] }): Work | null {
  const look = pick.look && lookOf(salon, pick.look)
  if (pick.look && !look) return null
  const extra = new Set(addOns(salon).map(({ id }) => id))
  if (look && pick.serviceIds.some((id) => !extra.has(id))) return null
  const ids = new Set([...(look ? [look.design.serviceId] : []), ...(look?.length === 'long' && salon.extensionId ? [salon.extensionId] : []), ...pick.serviceIds])
  const services = salon.services.filter(({ id }) => ids.has(id))
  if (services.length !== ids.size || services.every(({ kind }) => kind === 'add')) return null
  const consultation = services.some(({ kind }) => kind === 'consult')
  if (consultation && (look || pick.serviceIds.length !== 1)) return null
  const reference = salon.designs.find(({ id }) => id === pick.referenceId)
  if (pick.referenceId && (!consultation || !reference)) return null
  return {
    ...(reference ? { reference } : {}),
    look,
    services,
    minutes: services.reduce((sum, service) => sum + service.minutes, 0),
    price: services.reduce((sum, service) => sum + service.price, 0),
  }
}
export const designWork = (salon: Salon, design: Design): Work => workOf(salon, { look: pickOf(firstLook(salon, design)), serviceIds: [] })!

/** 이 아티스트가 맡을 수 있는 일인지. 한 분이 이어서 하므로 시술을 모두 할 때만 맡는다. */
type Skills = Pick<Artist, 'serviceIds' | 'portfolioIds'> & { designId?: string | null }
export const canDo = (artist: Skills, { services, reference }: Work): boolean =>
  services.every(({ id }) => artist.serviceIds.includes(id)) &&
  (!reference || (artist.designId === reference.id || !!artist.portfolioIds?.includes(reference.id)))

export const isConsult = (work: Work) => work.services[0]?.kind === 'consult'
export const consultationNote = '매장에서 색과 디자인을 함께 고릅니다. 시술은 별도로 예약해 주세요.'

export function portfolio(salon: Salon, artist: Skills) {
  return [...new Set([artist.designId, ...(artist.portfolioIds ?? [])])].flatMap((id) => {
    const design = salon.designs.find((item) => item.id === id)
    return design && canDo(artist, designWork(salon, design)) ? [design] : []
  })
}

export function artistLink(artist: Artist, design?: Design) {
  const params = new URLSearchParams({ artist: artist.slug })
  if (design) params.set('piece', design.id)
  return `/artists?${params}`
}

export function consultLink(service: Service, artist?: Artist, design?: Design) {
  const params = new URLSearchParams({ services: service.id, step: 'time' })
  if (artist) params.set('artist', artist.slug)
  if (design) params.set('reference', design.id)
  return `/reserve?${params}`
}

export const servicesLabel = (services: { name: string }[]): string => services.map(({ name }) => name).join(' + ')
export const workName = ({ look, services }: Work): string => look?.design.name ?? servicesLabel(services)
export const bookingName = ({ design, services }: Pick<Booking, 'design' | 'services'>): string => design || services.join(' + ')

/** 210 → 3시간 30분 */
export function spanLabel(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60]
  return [hours && `${hours}시간`, rest && `${rest}분`].filter(Boolean).join(' ')
}
export const won = (price: number): string => `${price.toLocaleString('ko-KR')}원`
/** 고른 모습을 예약과 올려 보기 주소에 담는다. */
export const lookQuery = (look: Look): string => {
  const { designId, colorId, shape, length } = pickOf(look)
  return new URLSearchParams({ design: designId, color: colorId, shape, length }).toString()
}
const known = <K extends string>(table: Record<K, string>, value: string | null): K | null => (value && Object.hasOwn(table, value) ? (value as K) : null)
/** 주소에서 읽는다. 누구나 고칠 수 있으므로 없는 값은 그 디자인의 처음 값으로 돌린다. */
export function readLook(salon: Salon, params: { get(key: string): string | null }): Look | null {
  const design = salon.designs.find(({ id }) => id === params.get('design'))
  if (!design) return null
  const first = firstLook(salon, design)
  return {
    design,
    color: salon.colors.find(({ id }) => id === params.get('color')) ?? first.color,
    shape: known(SHAPES, params.get('shape')) ?? first.shape,
    length: known(LENGTHS, params.get('length')) ?? first.length,
  }
}

export function pieceLink(salon: Salon, artists: Artist[], design: Design) {
  const artist = artists.find((item) => portfolio(salon, item).some(({ id }) => id === design.id))
  return artist ? artistLink(artist, design) : `/try?design=${design.id}`
}
