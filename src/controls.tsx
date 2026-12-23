import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FRI, SAT, SUN, MON, FREE, startOf, OWN, VIBES, at, clock, inr, hrs, plan, prices, when, type Ask, type Own, type Vibe, goDates, dname, ddate, nameOf, dateOf, noun } from './engine'
import { Icon } from './ui'
import type { Key } from './read'

const BACK = () => [{ v: at(SUN, 21), t: `${dname(SUN)} 9 PM`, s: '' }, { v: at(SUN, 23, 59), t: `${dname(SUN)} midnight`, s: '' }, { v: at(MON, 9), t: `${dname(MON)} 9 AM`, s: '' }]
export const backText = (b: number | null) => b === null ? BACK()[0].t : BACK().find(x => x.v === b)?.t ?? `${dname(b >= at(MON, 0) ? MON : SUN)} ${clock(b)}`
/** words that type themselves until you start */
export function useHints(lines: string[], off: boolean) {
  const [n, set] = useState(0), still = matchMedia('(prefers-reduced-motion: reduce)').matches, len = lines.map(l => l.length + 26), sum = len.reduce((a, b) => a + b, 0)
  useEffect(() => { if (off || still) return; const t = setInterval(() => set(x => (x + 1) % sum), 70); return () => clearInterval(t) }, [off])
  if (still) return lines[0]
  let k = n, i = 0; while (k >= len[i]) k -= len[i++]
  return lines[i].slice(0, Math.max(1, k))
}
export const Chip = ({ on, children, onClick }: { on?: boolean; children: ReactNode; onClick: () => void }) => <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={!!on} onClick={onClick}>{children}</button>
export const Range = ({ label, min, max, step, value, set }: { label: string; min: number; max: number; step: number; value: number; set: (n: number) => void }) => { const v = Math.min(max, Math.max(min, value)); return <input type="range" aria-label={label} min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} style={{ ['--v' as string]: ((v - min) / (max - min)) * 100 + '%' }} /> }

type P = { ask: Ask; set: (a: Ask) => void }
/** a number that rolls when it changes */
export const Num = ({ v }: { v: ReactNode }) => { const k = String(v); return <span className="num"><AnimatePresence mode="popLayout" initial={false}><motion.span key={k} initial={{ y: '-70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '70%', opacity: 0 }} transition={{ duration: .2 }}>{v}</motion.span></AnimatePresence></span> }
const fit = (a: Ask) => plan(a).plans.length
const Opt = ({ on, n, children, onClick }: { on: boolean; n: number; children: ReactNode; onClick: () => void }) => <button type="button" className={'chip' + (on ? ' on' : '') + (n ? '' : ' zero')} aria-pressed={on} onClick={onClick}>{children}<small aria-label={`${n} fit`}><Num v={n} /></small></button>
const BAR0 = at(FRI, 15), STEP = 30
export const fromOf = (a: Ask) => a.day ? at(SAT, 6) : startOf(a) ?? (a.leave === 'sat' ? at(SAT, 5) : FREE)
const slept = (t: number) => t <= at(SUN, 22) ? 'A full night’s sleep before work' : t <= at(MON, 2) ? 'A short sleep before work' : `Straight to work on ${dname(MON)}`
const short = (d: number) => { const [n, ...r] = ddate(d).split(' '); return [n.slice(0, 3), ...r].join(' ') }
/** The first and last day of the trip, counted from 25 December. */
const span = (a: Ask) => { const s = a.start ?? 0; return a.day ? [s + 1, s + 1] : [s + (a.leave === 'sat' ? 1 : 0), s + Math.floor((a.back ?? at(SUN, 21)) / 1440)] }
export const datesText = (a: Ask) => { const s = a.start ?? 0, [f, l] = span(a); return !a.more && s === 0 ? 'This weekend' : !a.more && s === 7 ? 'Next weekend' : f === l ? dateOf(f) : `${dateOf(f).slice(-3) === dateOf(l).slice(-3) ? dateOf(f).split(' ')[0] : dateOf(f)} to ${dateOf(l)}` }
/** Any days, from a day trip to four nights. Tap the day you leave, then the day you’re back. */
export function Dates({ ask, set, done }: P & { done: () => void }) {
  const [f0, l0] = span(ask), [pick, setPick] = useState<number | null>(null), day = (n: number) => new Date(2026, 11, 25 + n), [m, setM] = useState(day(f0).getFullYear() * 12 + day(f0).getMonth())
  const y = Math.floor(m / 12), mo = m % 12, one = Math.round((+new Date(y, mo, 1) - +new Date(2026, 11, 25)) / 864e5), len = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 6) % 7
  const [f, l] = pick === null ? [f0, l0] : [pick, pick], TODAY = -2, put = (a: number, b: number) => { set(goDates(ask, a, b)); setPick(null); done() }
  const tap = (n: number) => pick === null || n < pick || n > pick + 4 ? setPick(n) : put(pick, n)
  return <div className="cal">
    <div className="chips">{([['This weekend', 0, 2], ['Next weekend', 7, 9], ['Republic Day, 22 to 26 Jan', 28, 32]] as const).map(([t, a, b]) => <Chip key={t} on={pick === null && f0 === a && l0 === b} onClick={() => put(a, b)}>{t}</Chip>)}</div>
    <header><button type="button" className="ib" aria-label="Month before" disabled={m <= 2026 * 12 + 11} onClick={() => setM(m - 1)}><Icon n="back" s={18} /></button><b>{new Date(y, mo, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b><button type="button" className="ib" aria-label="Month after" disabled={m >= 2027 * 12 + 2} onClick={() => setM(m + 1)}><Icon n="right" s={18} /></button></header>
    <div className="days7">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <small key={i} aria-hidden="true">{d}</small>)}{Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}{Array.from({ length: len }, (_, i) => { const n = one + i, end = n === f || n === l; return <button type="button" key={n} aria-label={`${nameOf(n)} ${dateOf(n)}`} aria-pressed={n >= f && n <= l} disabled={n <= TODAY} className={(end ? 'end ' : '') + (n > f && n < l ? 'in ' : '') + (n === f && l > f ? 'a ' : '') + (n === l && l > f ? 'z ' : '') + (pick !== null && n > pick && n <= pick + 4 ? 'can' : '')} onClick={() => tap(n)}><i>{i + 1}</i></button> })}</div>
    <p className="nudge" role="status"><span>{pick === null ? 'Tap the day you leave.' : 'Now tap the day you’re back, up to four nights.'}</span>{pick !== null && <button type="button" className="link" onClick={() => put(pick, pick)}>Just this day</button>}</p>
  </div>
}
/** One bar for the whole trip. Drag either end, or tap a time to set it exactly. */
export function WhenPick({ ask, set }: P) {
  const BAR1 = at(MON, 12), LIM = { from: [at(FRI, 16), at(SAT, 12)], back: [at(SUN, 12), at(MON, 10)] } as const
  const [edit, setEdit] = useState<'from' | 'back' | null>(null), [cal, setCal] = useState(false), bar = useRef<HTMLDivElement>(null), a = fromOf(ask), b = ask.day ? at(SAT, 21) : ask.back ?? at(SUN, 21), n = fit(ask)
  const x = (t: number) => ((t - BAR0) / (BAR1 - BAR0)) * 100
  const put = (k: 'from' | 'back', t: number) => { const [lo, hi] = LIM[k], v = Math.min(hi, Math.max(lo, Math.round(t / STEP) * STEP)); if (v === (k === 'from' ? a : b)) return; const q: Ask = k === 'from' ? { ...ask, from: v, leave: v < at(SAT, 0) ? 'fri' : 'sat', day: undefined } : { ...ask, back: v, day: undefined }; if (fit(q) !== n) navigator.vibrate?.(8); set(q) }
  const drag = (k: 'from' | 'back') => (e: React.PointerEvent) => { if (!e.buttons || !bar.current) return; const r = bar.current.getBoundingClientRect(); put(k, BAR0 + ((e.clientX - r.left) / r.width) * (BAR1 - BAR0)) }
  const grip = (k: 'from' | 'back', v: number, t: string) => <motion.button type="button" role="slider" className={'grip ' + k} style={{ left: x(v) + '%' }} aria-label={t} aria-valuemin={LIM[k][0]} aria-valuemax={LIM[k][1]} aria-valuenow={v} aria-valuetext={when(v)} initial={{ x: 0 }} animate={{ x: k === 'from' ? [0, 9, 0] : [0, -9, 0] }} transition={{ delay: .5, duration: .7 }} onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag(k)} onKeyDown={e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? STEP : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -STEP : 0; if (d) { e.preventDefault(); put(k, v + d) } }}><i /></motion.button>
  const lab = (k: 'from' | 'back', t: string, v: number) => <button type="button" className={'endlab' + (edit === k ? ' on' : '')} aria-expanded={edit === k} onClick={() => setEdit(edit === k ? null : k)}><small>{t}</small><b>{when(v)}<Icon n="down" s={16} /></b></button>
  const days = edit === 'from' ? [[FRI, short(FRI)], [SAT, short(SAT)]] as const : [[SUN, short(SUN)], [MON, short(MON)]] as const, cur = edit === 'from' ? a : b, day = Math.floor(cur / 1440)
  const opts = edit ? Array.from({ length: (LIM[edit][1] - LIM[edit][0]) / STEP + 1 }, (_, i) => LIM[edit][0] + i * STEP).filter(t => Math.floor(t / 1440) === day) : []
  return <div className="when">
    <button type="button" className={'dates' + (cal ? ' on' : '')} aria-expanded={cal} onClick={() => { setCal(!cal); setEdit(null) }}><Icon n="calendar" s={16} />{datesText(ask)}<Icon n="down" s={14} /></button>
    <AnimatePresence initial={false}>{cal && <motion.div key="c" className="calwrap" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .22 }}><Dates ask={ask} set={set} done={() => setCal(false)} /></motion.div>}</AnimatePresence>
    <div className="endlabs">{lab('from', 'Leave after', a)}{lab('back', 'Home by', b)}</div>
    <AnimatePresence initial={false}>{edit && <motion.div key="e" className="exact" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .2 }}><div><span className="seg2">{days.map(([d, t]) => <button type="button" key={t} aria-pressed={d === day} className={d === day ? 'on' : ''} onClick={() => put(edit, edit === 'from' ? (d === FRI ? FREE : at(SAT, 6)) : (d === SUN ? at(SUN, 21) : at(MON, 6)))}>{t}</button>)}</span><select aria-label="Time" value={cur} onChange={e => put(edit, +e.target.value)}>{opts.map(t => <option key={t} value={t}>{clock(t)}</option>)}</select></div></motion.div>}</AnimatePresence>
    <div className="whenbar" ref={bar}>{Array.from({ length: MON }, (_, i) => i + 1).map(d => <u key={d} style={{ left: x(at(d, 0)) + '%' }} />)}<span className="free" style={{ left: x(a) + '%', width: x(b) - x(a) + '%' }}><b><Num v={b - a > 4400 ? Math.round((b - a) / 1440 * 2) / 2 : Math.round((b - a) / 60)} /> {b - a > 4400 ? 'days' : 'hours'} free</b></span>{grip('from', a, 'Leave after')}{grip('back', b, 'Home by')}</div>
    <div className="slicedays">{Array.from({ length: MON + 1 }, (_, d) => [d ? x(at(d, 0)) : 0, dname(d).slice(0, 3)] as const).map(([l, t]) => <span key={t} style={{ left: l + '%' }}>{t}</span>)}</div>
    <p className="nudge"><span>{ask.day ? 'Home the same night' : slept(b)}</span></p>
  </div>
}
const PACE = [{ v: 'slow', t: 'Stay in one place', s: 'Short ride, one plan a day' }, { v: 'go', t: 'Keep moving', s: 'More stops, fuller days' }] as const
const Pic = ({ v }: { v: 'slow' | 'go' }) => v === 'slow'
  ? <svg viewBox="0 0 160 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="pacepic slow"><rect width="160" height="76" fill="#d9ecdf" /><circle className="sun" cx="122" cy="22" r="9" fill="#ffb35c" /><path d="M0 58c34-16 66-12 92-6s46 2 68-6v30H0Z" fill="#8fbf9c" /><path d="M46 60 70 28l24 32Z" fill="#ff7a45" /><path d="M70 28 78 60H62Z" fill="#8a3410" /></svg>
  : <svg viewBox="0 0 160 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="pacepic go"><rect width="160" height="76" fill="#dbe9fb" /><path d="M0 56c40-14 70-8 100-4s40 0 60-6v30H0Z" fill="#9db9dc" /><path d="M14 60h132" stroke="#fff" strokeWidth="3" strokeDasharray="6 6" /><g fill="#0f6bff">{[34, 80, 126].map(x => <path key={x} d={`M${x} 46c-7-8-9-11-9-15a9 9 0 0 1 18 0c0 4-2 7-9 15Z`} />)}</g><g className="van"><rect x="0" y="50" width="26" height="12" rx="3" fill="#ff4f17" /><circle cx="6" cy="63" r="3" fill="#1a1a1a" /><circle cx="20" cy="63" r="3" fill="#1a1a1a" /></g></svg>
/** How full you like your days. Each choice says what it does, and the first places it brings up. */
export function PacePick({ ask, set }: P) {
  const top = ask.pace ? plan(ask).plans.slice(0, 3).map(p => p.trip.name.replace(' by night bus', '')) : []
  return <><div className="paces">{PACE.map(o => <button type="button" key={o.v} className={'pace' + (ask.pace === o.v ? ' on' : '')} aria-pressed={ask.pace === o.v} onClick={() => set({ ...ask, pace: ask.pace === o.v ? undefined : o.v })}><Pic v={o.v} /><b>{o.t}</b><small>{o.s}</small></button>)}</div>
    <AnimatePresence initial={false}>{top.length > 1 && <motion.p key={ask.pace} className="nudge" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><span>{top.slice(0, -1).join(', ')} and {top[top.length - 1]} come first</span></motion.p>}</AnimatePresence></>
}
const SORTS: { v: Ask['sort']; t: string }[] = [{ v: undefined, t: 'Best fit first' }, { v: 'low', t: 'Cheapest first' }, { v: 'near', t: 'Shortest ride first' }, { v: 'long', t: 'Most time there first' }]
export const sortText = (a: Ask) => SORTS.find(o => o.v === a.sort)!.t
export const SortPick = ({ ask, set }: P) => <div className="chips">{SORTS.map(o => <Chip key={o.t} on={ask.sort === o.v} onClick={() => set({ ...ask, sort: o.v })}>{o.t}</Chip>)}</div>
export const VibePick = ({ ask, set }: P) => { const ps = plan({ ...ask, not: [] }).plans, flip = (v: Vibe) => set({ ...ask, not: ask.not.filter(x => x !== v), vibes: ask.vibes.includes(v) ? ask.vibes.filter(x => x !== v) : [...ask.vibes, v] }); return <div className="chips">{VIBES.map(o => ({ ...o, n: ps.filter(p => p.trip.vibe === o.v).length })).filter(o => o.n || ask.vibes.includes(o.v)).map(o => <Opt key={o.v} n={o.n} on={ask.vibes.includes(o.v)} onClick={() => flip(o.v)}>{o.t}</Opt>)}</div> }

export function BudgetPick({ ask, set }: P) {
  const [t, setT] = useState<string | null>(null), ps = prices(ask), b = ask.budget, lo = ps[0]?.min ?? 0, hi = ps[ps.length - 1]?.min ?? 0
  const min = 1000, max = Math.max(8000, Math.ceil(hi / 500) * 500 + 500, Math.ceil(b / 500) * 500), f = (n: number) => Math.min(1, Math.max(0, (n - min) / (max - min)))
  const inn = ps.filter(q => q.min <= b), next = ps[inn.length], up = (n: number) => Math.ceil(n / 100) * 100, B = 26
  const bars = Array.from({ length: B }, (_, i) => ps.filter(q => Math.min(B - 1, Math.floor(f(q.min) * B)) === i).length), top = Math.max(1, ...bars)
  const put = (n: number) => { if (ps.filter(q => q.min <= n).length !== inn.length) navigator.vibrate?.(8); set({ ...ask, budget: n }) }
  const done = () => { const n = +(t ?? '').replace(/\D/g, ''); if (n) put(Math.min(40000, Math.max(500, n))); setT(null) }
  return <div className="budget">
    <div className="amount"><input inputMode="numeric" aria-label="Budget for each person" value={t ?? inr(b)} onFocus={e => { setT(String(b)); const el = e.currentTarget; requestAnimationFrame(() => el.select()) }} onChange={e => setT(e.target.value)} onBlur={done} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} /><span>{ask.people > 1 ? 'each, ' : ''}{ask.own === 'cab' ? 'with food and cab' : ask.own ? 'with food and petrol' : 'food and autos included'}</span><b className={'fits' + (inn.length ? '' : ' bad')}><Num v={inn.length} /> fit</b></div>
    {ps.length > 0 && <div className="hist" aria-hidden="true">{lo > min && <span className="under" style={{ width: f(lo) * 100 + '%' }} />}{bars.map((n, i) => <i key={i} className={n && min + (i / B) * (max - min) <= b && inn.length && min + (i / B) * (max - min) <= inn[inn.length - 1].min ? 'on' : ''} style={{ height: n ? 10 + (n / top) * 30 : 2 }} />)}</div>}
    <Range label="Budget for each person" min={min} max={max} step={100} value={b} set={put} />
    {ps.length > 0 && <>
      <div className="ends" aria-hidden="true"><span style={{ left: `clamp(0px, calc(${f(lo) * 100}% - 30px), calc(100% - 180px))` }}>Starts at {inr(lo)}</span><span className="end" style={f(hi) - f(lo) > .36 && f(hi) < .8 ? { left: `calc(${f(hi) * 100}% - 40px)` } : { right: 0 }}>{inr(hi)} covers all</span></div>
      <p className="nudge" role="status">{!inn.length ? <><span>Nothing fits below {inr(lo)}. Prices start in {ps[0].trip.name}.</span><button type="button" className="link" onClick={() => put(up(lo))}>Set {inr(up(lo))}</button></> : next ? <><span>{inr(up(next.min) - b)} more adds {next.trip.name}</span><button type="button" className="link" onClick={() => put(up(next.min))}>Add it</button></> : <span>Every place fits this budget.</span>}</p>
    </>}
  </div>
}
export const PeoplePick = ({ ask, set }: P) => <div className="peoplepick"><span className="folks" aria-hidden="true"><AnimatePresence initial={false}>{Array.from({ length: ask.people }, (_, i) => <motion.i key={i} initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 20 }} exit={{ scale: 0, width: 0 }} transition={{ type: 'spring', stiffness: 460, damping: 24 }}><Icon n="person" s={22} /></motion.i>)}</AnimatePresence></span><div className="stepper"><button type="button" aria-label="One less" disabled={ask.people < 2} onClick={() => set({ ...ask, people: ask.people - 1 })}><Icon n="minus" s={18} /></button><output aria-live="polite"><Num v={ask.people} /></output><button type="button" aria-label="One more" disabled={ask.people > 5} onClick={() => set({ ...ask, people: ask.people + 1 })}><Icon n="plus" s={18} /></button></div></div>
export const RidePick = ({ ask, set }: P) => { const v = ask.max ?? 600; return <div className="budget"><div className="amount"><output>{v >= 600 ? 'Any length' : `Under ${hrs(v)}`}</output><span>{v >= 600 ? '' : 'one way'}</span></div><Range label="Longest ride, one way" min={90} max={600} step={30} value={v} set={n => set({ ...ask, max: n >= 600 ? undefined : n })} /></div> }

const GO: (Own | undefined)[] = [undefined, 'bike', 'car', 'cab']
export const goText = (o?: Own) => o ? OWN[o].pick : 'Bus or train'
/** Your own bike or car changes the times, the cost and how far you can go. */
export const GoPick = ({ ask, set }: P) => <div className="chips">{GO.map(o => <Opt key={o ?? 'any'} on={ask.own === o} n={fit({ ...ask, own: o })} onClick={() => set({ ...ask, own: o })}><Icon n={o ?? 'bus'} s={18} />{goText(o)}</Opt>)}</div>

export const PICK: Record<string, [string, (p: P) => ReactNode]> = { back: ['When are you free?', WhenPick], budget: ['Budget', BudgetPick], people: ['People', PeoplePick], go: ['How will you go?', GoPick], vibes: ['Kind of place', VibePick], ride: ['Longest ride, one way', RidePick], sort: ['Sort', SortPick] }
const ROWS: { k: Key[]; id: string; t: string; C: (p: P) => ReactNode }[] = [{ k: ['back', 'leave'], id: 'back', t: 'When are you free?', C: WhenPick }, { k: ['people'], id: 'people', t: 'People', C: PeoplePick }, { k: ['go'], id: 'go', t: 'How will you go?', C: GoPick }, { k: ['budget'], id: 'budget', t: 'Budget', C: BudgetPick }, { k: ['vibes'], id: 'vibes', t: 'How do you like your weekend?', C: PacePick }]
export const Answers = ({ ask, set, open }: P & { open: Key[] }) => <div className="answers">{ROWS.filter(r => r.id === 'vibes' || r.id === 'go' || r.k.some(k => open.includes(k))).map(r => <section key={r.id} className={'ans ' + r.id}><h3>{r.t.replace('weekend', noun())}</h3><r.C ask={ask} set={set} /></section>)}</div>
/** A short pause while it reads what you said, so you see it happen before the page changes. */
export function useReading(ms: number) {
  const [busy, set] = useState(false), t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  return [busy, (then: () => void) => { if (busy) return; set(true); t.current = window.setTimeout(() => { set(false); then() }, ms) }] as const
}
export function SayBox({ say, hint, note }: { say: (t: string) => void; hint: string; note?: string }) {
  const [t, setT] = useState(''), [busy, read] = useReading(650), now = useRef(say); now.current = say
  return <form className={'saybox' + (busy ? ' busy' : '')} aria-busy={busy} onSubmit={e => { e.preventDefault(); if (t.trim()) read(() => { now.current(t); setT('') }) }}><label><Icon n="spark" s={20} /><input aria-label="Add anything else" value={t} readOnly={busy} onChange={e => setT(e.target.value)} placeholder={hint} enterKeyHint="send" /><button aria-label="Add" disabled={!t.trim() || busy}><Icon n="send" s={18} /></button></label>{note && !busy && <p role="status">{note}</p>}</form>
}
