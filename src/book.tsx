import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { JUMP, OWN, clock, fits, gapBefore, inr, isEarly, letsIn, nights, payNow, retOf, stayOf, total, when, type Pick, type Plan, noun } from './engine'
import { Icon, Strip } from './ui'
import { Scene } from './Scene'
import { CostList } from './sheets'
import { TopNav } from './start'
import type { PC } from './App'

export function Book({ p, ask, go, setPlan, wide }: PC) {
  const [step, set] = useState<'review' | 'ride' | 'stay' | 'jump' | 'rest'>('review')
  const s = stayOf(p), r = retOf(p), rooms = Math.ceil(ask.people / 2), up = JUMP * nights(p) * rooms, c = total(p, ask.people), left = ask.budget * ask.people - c, m = p.out.mode, road = p.trip.road?.by
  const put = (x: Partial<Pick>) => setPlan({ ...p, pick: { ...p.pick, ...x } })
  useEffect(() => { const t = step === 'ride' ? setTimeout(() => set(p.day ? 'rest' : 'stay'), 1000) : step === 'stay' ? setTimeout(() => set(p.pick.raised ? 'rest' : 'jump'), 1100) : step === 'rest' ? setTimeout(() => go('done'), 1100) : 0; return () => clearTimeout(t) }, [step])
  const other = p.trip.stays.filter(x => x.id !== s.id && letsIn(x, p.out)).sort((a, b) => a.price - b.price)[0], acts = p.trip.acts.filter(a => p.pick.acts.includes(a.id) && fits(a, p)), paid = [...acts].filter(a => a.price > 0).sort((a, b) => b.price - a.price)[0]
  const o = ['review', 'ride', 'stay', 'jump', 'rest'], st = (k: string) => { const i = o.indexOf(step), j = o.indexOf(k); return i === j ? 'now' : k === 'stay' && step === 'jump' ? 'stop' : i > j ? 'ok' : 'wait' }
  const Row = ({ k, icon, t, d }: { k: string; icon: string; t: string; d: string }) => { const x = st(k); return <li className={x}><span className="node"><Icon n={x === 'ok' ? 'check' : x === 'stop' ? 'warn' : icon} s={18} /></span><span><b>{t}</b><small>{x === 'now' ? 'Holding it for you' : x === 'ok' ? 'Held' : x === 'stop' ? 'The price changed' : d}</small></span></li> }
  const diff = other ? (other.price - s.price) * nights(p) * rooms : 0, word = m === 'flight' ? 'Flights' : m === 'train' ? 'Trains' : 'Buses', save = paid ? paid.price * ask.people : 0
  const Opt = ({ t, d, on }: { t: string; d: string; on: () => void }) => <button className="opt" onClick={on}><span><b>{t}</b><small>{d}</small></span><Icon n="right" s={18} /></button>
  const main = <>
    <header className="bar"><button className="ib" onClick={() => go('trip')} aria-label="Back"><Icon n="back" /></button><h1>{step === 'review' ? `Review your ${noun()}` : `Holding your ${noun()}`}</h1></header>
    <div className="narrow"><h2>{p.trip.name}, home {when(r.end)}</h2>
      {step === 'review' ? <><p className="sub">You leave {when(p.out.start)}.</p><CostList p={p} n={ask.people} /><p className={'sub' + (left < 0 ? ' bad' : '')}>{left < 0 ? `${inr(-left)} over your budget.` : `${inr(left)} of your budget is still yours.`}</p><button className="cta" onClick={() => set(road ? p.day ? 'rest' : 'stay' : 'ride')}>Hold everything</button><p className="sub ctr">You pay {inr(payNow(p, ask.people))} once it’s held. {road ? (road === 'cab' ? 'The cab and food you pay on the way.' : 'Petrol and food you pay on the way.') : 'Food and autos you pay there.'}</p></>
        : <ul className="hold">{road ? <li className="ok"><span className="node"><Icon n={road} s={18} /></span><span><b>{road === 'cab' ? 'Cab both ways' : `Your ${OWN[road].t}`}</b><small>{road === 'cab' ? 'You pay the driver' : 'No tickets to book'}. Leave {when(p.out.dep)}</small></span></li> : <Row k="ride" icon={m} t={`${word} both ways`} d={`${when(p.out.dep)} and ${when(r.dep)}`} />}{!p.day && <Row k="stay" icon="bed" t={s.name} d={`${nights(p)} night${nights(p) > 1 ? 's' : ''}`} />}<Row k="rest" icon="star" t="Things to do" d={acts.map(a => a.name).join(', ') || 'Nothing to book'} /></ul>}
      {step === 'jump' && <motion.section role="alert" className="jump" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><h3>{s.name} went up by {inr(up)}</h3><p className="sub">{road ? '' : `Your ${word.toLowerCase()} are still held. `}Nothing changes till you choose.</p>
        <Opt t={`Pay ${inr(up)} more`} d={left - up >= 0 ? `Still in budget, ${inr(left - up)} left${ask.people > 1 ? " for " + ask.people : ""}` : `${inr(up - left)} over your budget`} on={() => { put({ raised: s.id }); set('rest') }} />
        {other && <Opt t={`Move to ${other.name}`} d={`${diff > 0 ? inr(diff) + ' more' : inr(-diff) + ' less'} than before. ${other.area}`} on={() => { put({ stay: other.id, raised: s.id }); set('rest') }} />}
        {paid && <Opt t={`Keep it, skip ${paid.name}`} d={`You pay ${inr(Math.abs(up - save))} ${up >= save ? 'more' : 'less'} in all`} on={() => { put({ raised: s.id, acts: p.pick.acts.filter(x => x !== paid.id) }); set('rest') }} />}
      </motion.section>}
    </div></>
  return wide ? <><TopNav /><div className="wrap two"><div>{main}</div><Card p={p} /></div></> : main
}
const Card = ({ p, children }: { p: Plan; children?: ReactNode }) => <aside className="pass"><Scene art={p.trip.art} /><div className="passin"><h2>{p.trip.name}</h2><Strip p={p} /><dl><div><dt>Leave home</dt><dd>{when(p.out.start)}</dd></div>{!p.day && <div><dt>Stay</dt><dd>{stayOf(p).name}</dd></div>}<div><dt>Back home</dt><dd>{when(retOf(p).end)}</dd></div>{children}</dl></div></aside>
export function Done({ p, ask, restart, go, wide }: PC) {
  const [late, setLate] = useState(false), [pay, setPay] = useState<'' | 'paying' | 'paid'>(''), now = payNow(p, ask.people), later = total(p, ask.people) - now, r = retOf(p), s = stayOf(p), gap = gapBefore(p), L = 90, arr = p.out.arr + L
  useEffect(() => { const t = pay === 'paying' ? setTimeout(() => { setPay('paid'); document.querySelector('.scroll')?.scrollTo({ top: 0 }) }, 1600) : 0; return () => clearTimeout(t) }, [pay])
  const pass = <Card p={p}><div><dt>Whole trip{ask.people > 1 ? `, for ${ask.people}` : ''}</dt><dd>{inr(now + later)}</dd></div><div><dt>{p.trip.road ? (p.trip.road.by === 'cab' ? 'Cab and food, paid on the way' : 'Petrol and food, paid on the way') : 'Food and autos, paid there'}</dt><dd>{inr(later)}</dd></div></Card>
  const main = <div className="narrow done">
    <motion.span className="tick" initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}><Icon n="check" s={32} /></motion.span>
    <h1>{pay === 'paid' ? `Your ${noun()} is booked` : `Your ${noun()} is held`}</h1><p className="sub" role="status">{pay === 'paid' ? `${inr(now)} paid. ${p.trip.road ? 'Your stay' : 'Rides, stay'} and things to do are yours.` : 'Pay in the next 20 minutes to keep it.'}</p>
    {!wide && pass}
    {!late ? <button className="link ctr" onClick={() => setLate(true)}>{p.trip.road ? 'What if I reach late?' : `What if my ${p.out.mode} is late?`}</button> : <motion.section className="latebox" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><h3>{p.trip.road ? 'If you’re 90 minutes late' : 'If it’s 90 minutes late'}</h3><p>You’d reach at {clock(arr)}. {p.day ? 'You lose that time there.' : isEarly(p) ? (s.late >= arr ? `${s.name} still lets you in.` : `${s.name} shuts at ${clock(s.late)}, so call them or move that night to a stay with an open desk.`) : gap >= L ? `Your room opens at ${clock(s.opens)} anyway.` : 'Your room will be ready.'} The trip home stays the same.</p></motion.section>}
    {pay !== 'paid' && <><button className="cta" disabled={!!pay} onClick={() => setPay('paying')}>{pay ? 'Opening Cleartrip’s payment page' : `Pay ${inr(now)}`}</button></>}{pay !== 'paid' && <button className="link ctr" onClick={() => go('trip')}>Change the plan</button>}<button className="link ctr" onClick={restart}>Plan another weekend</button>
  </div>
  return wide ? <><TopNav /><div className="wrap two">{main}{pass}</div></> : main
}
