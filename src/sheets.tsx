import { useState } from 'react'
import { WORK, at, clock, each, hrs, inr, isEarly, letsIn, lines, rate, retOf, SAT, stayOf, total, when, type Ask, type Plan, type Stay, isWeekend, dateOf } from './engine'
import { Icon, Sheet } from './ui'
import { Num } from './controls'
import { Compare } from './compare'
import type { Ctx } from './App'

export function Sheets(c: Ctx & { peek: (p: Plan) => void }) { const { sheet, setSheet, p, ask } = c; return sheet === 'compare' ? <Compare c={c} open={c.peek} /> : p && sheet === 'share' ? <Share p={p} ask={ask} close={() => setSheet(null)} /> : null }
export function Stays({ p, change }: Ctx & { p: Plan }) {
  const best = p.trip.stays.find(s => s.id === p.base)!, ls = [...p.trip.stays].sort((a, b) => a === best ? -1 : b === best ? 1 : +letsIn(b, p.out) - +letsIn(a, p.out) || a.price - b.price)
  return <div className="stays">{ls.map(s => <StayCard key={s.id} s={s} p={p} best={s === best} pick={() => { change({ stay: s.id }, `Staying at ${s.name}`) }} />)}<p className="sub">Sorted by what fits your times and money. None of these are ads.</p></div>
}
function StayCard({ s, p, best, pick }: { s: Stay; p: Plan; best: boolean; pick: () => void }) {
  const ok = letsIn(s, p.out), gap = isEarly(p) ? 0 : Math.max(0, at(SAT, 0) + s.opens - p.out.arr), sel = p.pick.stay === s.id
  const why = !ok ? `You reach at ${clock(p.out.arr)}, the desk shuts at ${clock(s.late)}` : isEarly(p) ? (s.late >= 1800 ? 'Desk is open all night' : `Lets you in till ${clock(s.late)}`) : gap ? `Room opens at ${clock(s.opens)}. ${s.bags ? 'They’ll keep your bags till then' : 'They can’t keep bags'}` : 'Room is ready when you reach'
  return <article className={'staycard' + (ok ? '' : ' off') + (sel ? ' sel' : '')}>
    <div className="row"><b>{s.name}</b><b>{inr(rate(p, s))}</b></div><div className="row dim"><span>{s.area}</span><span>a night</span></div>
    <p className={ok ? 'fit' : 'fit bad'}><Icon n={ok ? 'check' : 'close'} s={16} />{why}</p>
    <p className="guest">“{s.guest}” <small>Guest, {s.age}</small></p>
    {ok && <div className="row end"><span className="dim">{best ? 'Fits best' : ''}</span><button className={sel ? 'link' : 'dark sm'} onClick={pick} disabled={sel}>{sel ? 'Chosen' : 'Choose'}</button></div>}
  </article>
}
export const CostList = ({ p, n }: { p: Plan; n: number }) => <ul className="costs">{lines(p, n).map(l => <li key={l.label} className={l.forgot ? 'forgot' : ''}><span><b>{l.label}</b><small>{l.note}</small></span><em><Num v={inr(l.cost)} /></em></li>)}<li className="sum"><span><b>Total</b>{n > 1 && <small>{inr(each(p, n))} each</small>}</span><em><Num v={inr(total(p, n))} /></em></li></ul>
function Share({ p, ask, close }: { p: Plan; ask: Ask; close: () => void }) {
  const [ok, set] = useState<null | boolean>(null)
  const msg = [`${p.trip.name}, ${isWeekend() ? 'this weekend' : `${dateOf((ask.start ?? 0) + Math.floor(p.out.start / 1440))} to ${dateOf((ask.start ?? 0) + Math.floor(retOf(p).end / 1440))}`}?`, `Leave ${when(p.out.start)}, home ${when(retOf(p).end)}.`, `${inr(each(p, ask.people))}${ask.people > 1 ? ' each' : ''}, with food and ${p.trip.road ? (p.trip.road.by === 'cab' ? 'the cab' : 'petrol') : 'autos'}.`, ...(p.day ? [] : [p.pick.stay ? `Staying at ${stayOf(p).name}.` : 'Stay not picked yet, help me choose.']), 'In or out?'].join('\n')
  return <Sheet title="Ask your friends first" onClose={close}><pre className="msg">{msg}</pre><button className="cta" onClick={() => navigator.clipboard.writeText(msg).then(() => set(true), () => set(false))}>{ok ? 'Copied, paste it in your group' : 'Copy message'}</button>{ok === false && <p className="sub bad">Couldn’t copy. Press and hold the message instead.</p>}</Sheet>
}
export const restText = (p: Plan) => hrs(Math.max(0, WORK - retOf(p).end))
