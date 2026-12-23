import type { Leg, Plan, Stay, Trip } from './engine'

/** The short rides at both ends: home to the station, and the station to your stay. Fares are for the whole auto or cab, one way. */
export type Hop = 'auto' | 'cab' | 'bike' | 'drop' | 'walk'
type R = [min: number, by: Hop, fare: number]
const REACHES: Record<string, Record<string, R>> = {
  maha: { s1: [8, 'walk', 0], s2: [10, 'auto', 100], s3: [3, 'walk', 0] }, ali: { s1: [20, 'auto', 120], s2: [8, 'auto', 60], s3: [6, 'walk', 0] },
  lona: { s1: [10, 'auto', 100], s2: [10, 'auto', 100], s3: [5, 'walk', 0] }, goa: { s1: [40, 'cab', 650], s2: [35, 'cab', 600], s3: [35, 'cab', 600] },
  kolh: { s1: [10, 'auto', 60], s2: [8, 'auto', 50], s3: [2, 'walk', 0] }, goabus: { s1: [15, 'auto', 150], s3: [20, 'auto', 180] },
  sata: { s1: [15, 'auto', 120], s2: [8, 'walk', 0], s3: [12, 'auto', 100] }, panc: { s1: [6, 'walk', 0], s2: [8, 'auto', 60], s3: [3, 'walk', 0] },
  math: { s1: [15, 'walk', 0], s2: [2, 'walk', 0] }, karj: { s1: [20, 'auto', 150], s2: [20, 'auto', 150] }, kola: { s1: [15, 'auto', 100], s2: [2, 'walk', 0] },
  nash: { s1: [20, 'auto', 150], s2: [10, 'auto', 90], s3: [20, 'auto', 200] }, ello: { s1: [45, 'cab', 300], s2: [3, 'walk', 0] },
  mumb: { s1: [6, 'walk', 0], s2: [10, 'cab', 90], s3: [10, 'cab', 80] }, igat: { s1: [20, 'auto', 170], s2: [5, 'walk', 0] }, ganp: { s1: [10, 'auto', 80], s2: [5, 'walk', 0] },
}
const STOP: Record<string, string> = { goa: 'Goa airport', goabus: 'Margao bus stand', ello: 'Sambhajinagar bus stand', mumb: 'CSMT', math: 'the market', kola: 'Kolad bus stop' }
/** How long each outing takes to reach, and how you get there. */
const OUT: Record<string, Record<string, [number, 'walk' | 'auto' | 'cab']>> = {
  maha: { a1: [35, 'cab'], a2: [10, 'auto'], a3: [45, 'cab'] }, ali: { a1: [10, 'walk'], a2: [15, 'auto'], a3: [5, 'walk'] }, lona: { a1: [25, 'auto'], a2: [25, 'auto'], a3: [30, 'auto'] },
  goa: { a2: [5, 'walk'], a3: [15, 'auto'] }, goabus: { a2: [5, 'walk'] }, kolh: { a2: [10, 'walk'], a3: [10, 'auto'] }, sata: { a1: [15, 'auto'], a3: [30, 'auto'] }, panc: { a2: [10, 'auto'] },
  karj: { a1: [30, 'auto'], a3: [35, 'auto'] }, kola: { a1: [15, 'auto'], a2: [15, 'auto'], a3: [10, 'auto'] }, nash: { a1: [20, 'auto'], a2: [45, 'cab'], a3: [20, 'auto'] }, ello: { a2: [40, 'cab'], a3: [20, 'cab'] },
  mumb: { a1: [10, 'cab'], a2: [10, 'cab'], a3: [10, 'walk'] }, igat: { a1: [20, 'auto'], a2: [25, 'auto'], a3: [10, 'auto'] }, ganp: { a1: [20, 'auto'], a2: [5, 'walk'], a3: [35, 'auto'] },
}
export const NAME: Record<Hop, string> = { auto: 'Auto', cab: 'Cab', bike: 'My bike, parked there', drop: 'Someone drops me', walk: 'Walk' }
const SEATS: Record<Hop, number> = { auto: 3, cab: 4, bike: 2, drop: 99, walk: 99 }
export const many = (h: Hop, n: number) => Math.ceil(n / SEATS[h])

/** Where you get on in Pune. */
export const fromStop = (t: Trip, l: Leg) => l.mode === 'flight' ? 'Pune airport' : l.name.split(' from ')[1] ?? (t.sat ?? t.fri)?.name.split(' from ')[1] ?? 'the station'
export const stopOf = (t: Trip, l: Leg) => STOP[t.id] ?? `${t.name} ${l.mode === 'train' ? 'station' : 'bus stand'}`

const std = (p: Plan): Hop => p.out.mode === 'flight' ? 'cab' : 'auto'
const HOME: Record<'near' | 'air', Partial<Record<Hop, R>>> = {
  near: { auto: [30, 'auto', 120], cab: [25, 'cab', 220], bike: [25, 'bike', 40], drop: [25, 'drop', 0] }, air: { auto: [40, 'auto', 200], cab: [30, 'cab', 300], bike: [30, 'bike', 100], drop: [30, 'drop', 0] },
}
const side = (p: Plan) => HOME[p.out.mode === 'flight' ? 'air' : 'near']
export const homeHop = (p: Plan): R => side(p)[p.pick.home ?? std(p)]!
export const homeHops = (p: Plan) => Object.values(side(p)) as R[]

export const nearStd = (t: Trip, s: Stay): R => REACHES[t.id]?.[s.id] ?? [20, 'auto', 0]
/** Autos and cabs both work in most places. For a short walk an auto is there if the bags are heavy. */
export const nearHops = (t: Trip, s: Stay): R[] => { const r = nearStd(t, s); return t.id === 'math' || r[1] === 'cab' ? [r] : r[1] === 'walk' ? [r, [Math.max(2, Math.round(r[0] / 3)), 'auto', 40]] : [r, [r[0], 'cab', Math.round(r[2] * 1.7 / 10) * 10]] }
export const nearHop = (p: Plan, s: Stay): R => nearHops(p.trip, s).find(r => r[1] === p.pick.near) ?? nearStd(p.trip, s)

/** What your choices add to or take off the usual rides, there and back. */
const both = (r: R, n: number) => r[2] * many(r[1], n) * 2
export function hopExtra(p: Plan, s: Stay, n: number) {
  if (p.trip.road) return 0
  return both(homeHop(p), n) - both(side(p)[std(p)]!, n) + (p.day ? 0 : both(nearHop(p, s), n) - both(nearStd(p.trip, s), n))
}
export const hopCost = both
/** What is left for getting to the things you do. */
export const outings = (p: Plan, s: Stay, n: number) => Math.max(0, p.trip.local * Math.ceil(n / 3) - both(side(p)[std(p)]!, n) - (p.day ? 0 : both(nearStd(p.trip, s), n)))

/** "25 min by auto", or by your own bike or car. Left out where the note already says it. */
export function reachAct(t: Trip, id: string, note: string) {
  const r = OUT[t.id]?.[id]
  if (!r || /auto|jeep|cab|on foot|walk|scooter/i.test(note)) return ''
  return `${r[0]} min ${r[1] === 'walk' ? 'on foot' : t.road ? (t.road.by === 'bike' ? 'on your bike' : t.road.by === 'car' ? 'by car' : 'by cab') : r[1] === 'cab' ? 'by cab' : 'by auto'}`
}
