import { EMPTY, plan, withOut, type Ask, type Pick, type Plan } from './engine'
import type { Key } from './read'
import type { Screen } from './App'

/** On a computer the planner sits inside a screen that can shrink. The address and the back button belong to the page around it. */
export const inside = new URLSearchParams(location.search).has('app') && window.parent !== window
export const W: Window = inside ? window.parent : window

const slug = (p: Plan) => p.trip.name.toLowerCase().replace(/\s+/g, '-')
export const pathOf = (s: Screen, p?: Plan) => s === 'home' || !p && ['trip', 'book', 'done'].includes(s) ? '/' : s === 'quick' ? '/plan' : s === 'list' ? '/weekends' : `/trip/${slug(p!)}${s === 'book' ? '/book' : s === 'done' ? '/booked' : ''}`
export const titleOf = (s: Screen, p?: Plan) => `${s === 'quick' ? 'Your weekend' : s === 'list' ? 'Weekends that fit' : s === 'home' || !p ? 'Weekend planner' : s === 'done' ? `${p.trip.name}, booked` : s === 'book' ? `Review ${p.trip.name}` : p.trip.name}, by Siddhesh Nagawade`

type Saved = { id: string; out: string; pick: Pick }
type Kept = { ask: Ask; text: string; open: Key[]; fresh: boolean; p?: Saved; kept: Saved[] }
const pack = (p: Plan): Saved => ({ id: p.trip.id, out: p.out.id, pick: p.pick })
const unpack = (s: Saved | undefined, ask: Ask): Plan | undefined => {
  const q = s && plan({ ...ask, hide: [] }).plans.find(x => x.trip.id === s.id)
  if (!s || !q) return
  return { ...withOut(q, [q.trip.fri, q.trip.sat, q.trip.day].find(l => l?.id === s.out) ?? q.out), pick: s.pick }
}
export const save = (x: Omit<Kept, 'p' | 'kept'>, p: Plan | undefined, kept: Plan[]) => { try { W.sessionStorage.setItem('plan', JSON.stringify({ ...x, p: p && pack(p), kept: kept.map(pack) })) } catch { /* private window */ } }
const load = (): Kept | undefined => { try { return JSON.parse(W.sessionStorage.getItem('plan') ?? 'null') ?? undefined } catch { return undefined } }

/** Opens the page in the address, with your answers if you had given any. */
export function boot() {
  const [a, name, b] = W.location.pathname.split('/').filter(Boolean), s = a ? load() : undefined, ask = s?.ask ?? EMPTY
  let screen: Screen = a === 'plan' ? 'quick' : a === 'weekends' ? 'list' : a === 'trip' ? (b === 'book' ? 'book' : b === 'booked' ? 'done' : 'trip') : 'home', p = unpack(s?.p, ask)
  if (a === 'trip') {
    if (!p || slug(p) !== name) p = plan({ ...ask, hide: [] }).plans.find(q => slug(q) === name)
    if (!p) screen = 'home'
    else if (screen !== 'trip' && !p.pick.stay && !p.day) screen = 'trip'
  }
  const kept = Object.fromEntries((s?.kept ?? []).map(k => [k.id, unpack(k, ask)] as const).filter((x): x is readonly [string, Plan] => !!x[1]))
  return { screen, ask, p, kept, text: s?.text ?? '', open: s?.open, fresh: s?.fresh ?? true }
}
