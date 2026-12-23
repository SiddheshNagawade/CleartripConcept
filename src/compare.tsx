import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MODES, each, hrs, inr, rate, rest, retOf, ride, stayOf, there, when, type Ask, type Plan } from './engine'
import { Icon, Sheet } from './ui'
import { Scene } from './Scene'
import type { Ctx } from './App'

export const pinned = (c: Ctx) => c.ask.pins.map(id => c.res.plans.find(p => p.trip.id === id)).filter((p): p is Plan => !!p)
const spring = { type: 'spring', stiffness: 420, damping: 36 } as const

/** What you pinned waits in the corner, so the list stays as it is. */
export function Pile({ c, up }: { c: Ctx; up: boolean }) {
  const ps = pinned(c), n = ps.length
  return <AnimatePresence>{n > 0 && <motion.button key="pile" type="button" className={'pile' + (n > 1 ? ' two' : '') + (up ? ' up' : '')} onClick={() => c.setSheet('compare')} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: .12 } }} transition={spring}>
    <span className="heap" aria-hidden="true">{ps.slice(-3).map((p, i) => <motion.i key={p.trip.id} layoutId={'pin-' + p.trip.id} initial={{ scale: .2, y: -50 }} animate={{ scale: 1, y: 0, rotate: [-7, 5, -3][i] }} transition={spring} style={{ borderRadius: 8 }}><Scene art={p.trip.art} /></motion.i>)}</span>
    <span role="status">{n > 1 ? `Compare ${n}` : '1 pinned'}</span>
  </motion.button>}</AnimatePresence>
}

type Row = { t: string; v: (p: Plan) => string; s?: (p: Plan) => string; n?: (p: Plan) => number; good?: string }
const rows = (ask: Ask): Row[] => [
  { t: ask.people > 1 ? 'Price each' : 'Price', v: p => inr(each(p, ask.people)), n: p => each(p, ask.people), good: 'Lowest' },
  { t: 'Home by', v: p => when(retOf(p).end), s: p => `${hrs(rest(p))} before work`, n: p => -rest(p), good: 'Most rest' },
  { t: 'Time there', v: p => `${Math.round(there(p) / 60)} hours`, n: p => -Math.round(there(p) / 60), good: 'Longest' },
  { t: 'Ride, one way', v: p => hrs(ride(p)), s: p => p.trip.road ? `Your ${p.trip.road.by}`.replace('Your cab', 'Cab') : MODES[p.out.mode].replace(/s$|es$/, '').replace(/^./, x => x.toUpperCase()), n: ride, good: 'Shortest' },
  { t: 'Stay', v: p => p.day ? 'Not needed' : stayOf(p).name, s: p => p.day ? '' : `${inr(rate(p, stayOf(p)))} a night` },
  { t: 'Things to do', v: p => p.trip.acts.filter(a => p.pick.acts.includes(a.id)).map(a => a.name).join(', ') || 'Free time' },
  { t: 'Good to know', v: p => p.trip.crowd ? 'It gets crowded' : p.trip.steps ? 'A lot of walking' : 'Quiet and easy' },
]
/** The difference in a sentence, so you don’t have to read every row. */
function difference(ps: Plan[], ask: Ask) {
  if (ps.length < 2) return ''
  const least = (f: (p: Plan) => number, gap: number) => { const s = [...ps].sort((a, b) => f(a) - f(b)); return f(s[1]) - f(s[0]) >= gap ? { p: s[0], d: f(s[1]) - f(s[0]) } : null }
  const two = ps.length === 2, by = new Map<string, string[]>(), add = (x: { p: Plan; d: number } | null, t: (d: number) => string) => { if (x) by.set(x.p.trip.name, [...(by.get(x.p.trip.name) ?? []), t(x.d)]) }
  add(least(p => each(p, ask.people), 50), d => two ? `saves ${inr(d)}${ask.people > 1 ? ' each' : ''}` : 'costs the least')
  add(least(p => -Math.round(there(p) / 60), 1), d => two ? `gives you ${d} more hour${d > 1 ? 's' : ''} there` : 'gives you the most time there')
  add(least(ride, 15), d => two ? `has a ride ${hrs(d)} shorter` : 'has the shortest ride')
  return [...by].map(([n, l]) => `${n} ${l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]}.`).join(' ') || 'They are almost the same. Go with the one you like.'
}

export function Compare({ c, open }: { c: Ctx; open: (p: Plan) => void }) {
  const { ask, setAsk, res, setSheet, wide } = c, ps = pinned(c), [ok, setOk] = useState(false), close = () => setSheet(null)
  const drop = (p: Plan) => { const pins = ask.pins.filter(i => i !== p.trip.id); setAsk({ ...ask, pins }); if (ps.length < 2) close() }
  const more = ps.length === 1 ? res.plans.filter(p => !ask.pins.includes(p.trip.id)).slice(0, 3) : [], n = ps.length + (more.length ? 1 : 0)
  const msg = [`${ps.map(p => p.trip.name).join(' or ')}?`, ...ps.map(p => `${p.trip.name}: ${inr(each(p, ask.people))}${ask.people > 1 ? ' each' : ''}, home ${when(retOf(p).end)}, ${Math.round(there(p) / 60)} hours there.`)].join('\n')
  return <Sheet title={ps.length > 1 ? 'Which one?' : 'Compare'} onClose={close} cls="cmp">
    {ps.length > 1 && <p className="diff" role="status">{difference(ps, ask)}</p>}
    <div className="cmpscroll"><div className="cmpgrid" style={{ gridTemplateColumns: `${wide ? '132px ' : ''}repeat(${n}, minmax(${wide ? 200 : 144}px, 1fr))` }}>
      {wide && <span />}
      {ps.map(p => <div key={p.trip.id} className="cmphead"><motion.i layoutId={'pin-' + p.trip.id} transition={spring} style={{ borderRadius: 12 }}><Scene art={p.trip.art} /></motion.i><button type="button" className="unpin" aria-label={`Unpin ${p.trip.name}`} onClick={() => drop(p)}><Icon n="close" s={16} /></button><b>{p.trip.name}</b></div>)}
      {more.length > 0 && <div className="cmpadd" style={{ gridColumn: wide ? 3 : 2, gridRow: `1 / span ${wide ? rows(ask).length + 2 : rows(ask).length * 2 + 2}` }}><b>Compare it with</b>{more.map(p => <button key={p.trip.id} type="button" onClick={() => setAsk({ ...ask, pins: [...ask.pins, p.trip.id] })}><i><Scene art={p.trip.art} /></i><span><b>{p.trip.name}</b><small>{inr(each(p, ask.people))}</small></span><Icon n="plus" s={18} /></button>)}</div>}
      {rows(ask).map(r => { const v = r.n && ps.length > 1 ? ps.map(r.n) : [], m = Math.min(...v), only = v.filter(x => x === m).length === 1
        return <div key={r.t} className="cmprow"><small className="cmplab" style={wide ? undefined : { gridColumn: `1 / span ${ps.length}` }}><span>{r.t}</span></small>{ps.map((p, i) => { const win = only && v[i] === m; return <div key={p.trip.id} className={win ? 'win' : ''}><b>{r.v(p)}</b>{win ? <small><Icon n="check" s={14} />{r.good}</small> : null}{r.s?.(p) && <small>{r.s(p)}</small>}</div> })}</div> })}
      {wide && <span />}
      {ps.map(p => <button key={p.trip.id} type="button" className="dark cmpgo" onClick={() => open(p)}>See {p.trip.name}</button>)}
    </div></div>
    {ps.length > 1 && <button type="button" className="link ctr" onClick={() => navigator.clipboard.writeText(msg).then(() => setOk(true), () => setOk(false))}>{ok ? 'Copied, paste it in your group' : 'Ask your friends'}</button>}
  </Sheet>
}
