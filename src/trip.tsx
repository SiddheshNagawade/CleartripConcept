import type { ReactNode } from 'react'
import { CHECKOUT, FRI, MON, SAT, SUN, at, backOf, clash, clock, each, fits, gapBefore, hrs, inr, isEarly, letsIn, nights, rest, retOf, stayOf, there, timings, when, withOut, type Leg, type Timing, dname, ddate, noun } from './engine'
import { fromStop, homeHop, nearHop, nearStd, reachAct, stopOf, NAME } from './rides'
import { Icon, Strip } from './ui'
import { Scene } from './Scene'
import { Num, backText } from './controls'
import { CostList, Stays } from './sheets'
import { TopNav } from './start'
import type { PC } from './App'

const gain = (t: Timing) => [t.d ? `${inr(Math.abs(t.d))} ${t.d < 0 ? 'less' : 'more'}` : 'Same price', t.h ? `${hrs(Math.abs(t.h))} ${t.h > 0 ? 'more there' : 'less there'}` : '']
function Tile({ t, on, pick, back }: { t: Timing; on: boolean; pick: () => void; back?: boolean }) {
  const [money, time] = gain(t)
  return <button className={'tile' + (on ? ' on' : '')} aria-pressed={on} onClick={pick}><b>{when(t.leg.dep)}</b>{on ? <small>{back ? `Home ${when(t.leg.end)}` : `Reach ${when(t.leg.arr)}`}</small> : <><small className={t.d < 0 ? 'good' : ''}>{money}</small>{time && <small>{time}</small>}{t.late && <small className="bad">Home {when(t.leg.end)}</small>}{t.need && <small>Needs {dname(FRI)} evening</small>}</>}</button>
}
export function Times({ p, ask, setPlan, change }: PC) {
  const { outs, rets, best } = timings(p, ask)
  if (p.day) return null
  const setOut = (o: Leg) => setPlan(withOut(p, o), `Leaving ${when(o.dep)}`)
  return <section className="times"><h2>Pick your times</h2>
    {best && <div className="save"><span><b>Cheapest version, {inr(each(p, ask.people) - best.save)}{ask.people > 1 ? ' each' : ''}</b><small>Leave {when(best.out.dep)}, start back {when(best.ret.dep)}.{best.lose > 0 ? ` ${hrs(best.lose)} less there.` : ''}</small></span><button className="link" onClick={() => { const q = withOut(p, best.out); setPlan({ ...q, pick: { ...q.pick, ret: best.ret.id } }, `Saved ${inr(best.save)}`) }}>Switch</button></div>}
    {outs.length > 1 && <><h3>Going</h3><div className="tilesrow">{outs.map(t => <Tile key={t.id} t={t} on={t.leg === p.out} pick={() => t.leg !== p.out && setOut(t.leg)} />)}</div></>}
    <h3>Coming back</h3><div className="tilesrow">{rets.map(t => <Tile key={t.id} back t={t} on={t.id === p.pick.ret} pick={() => t.id !== p.pick.ret && change({ ret: t.id }, `Home ${when(t.leg.end)}`)} />)}</div>
  </section>
}

export function Trip(c: PC) {
  const { p, ask, go, change, setSheet, wide } = c, t = p.trip, r = retOf(p), s = stayOf(p), chosen = !!p.pick.stay, letin = t.stays.filter(x => letsIn(x, p.out)), gap = gapBefore(p), late = !p.day && r.end > backOf(ask), name = t.name.replace(' by night bus', '')
  const kept = t.acts.filter(a => p.pick.acts.includes(a.id) && fits(a, p)), lost = t.acts.filter(a => p.pick.acts.includes(a.id) && !fits(a, p)), more = p.day ? [] : t.acts.filter(a => !p.pick.acts.includes(a.id) && fits(a, p))
  type It = { t: number; k: string; el: ReactNode }
  const line = (time: number, k: string, icon: string, title: ReactNode, sub?: ReactNode, end?: ReactNode, cls = ''): It => ({ t: time, k, el: <li key={k} className={cls}><time>{clock(time)}</time><span className="node"><Icon n={icon} s={17} /></span><div className="body"><b>{title}</b>{sub && <small>{sub}</small>}{end}</div></li> })
  // the small rides in between, unless you drive all the way
  const hh = homeHop(p), nh = nearHop(p, s), ms = letin.map(x => nearStd(t, x)[0]), walk = letin.map(x => nearStd(t, x)[1] === 'walk'), pune = fromStop(t, p.out), stop = stopOf(t, p.out)
  const hop = (time: number, k: string, by: string, title: string, sub = '', edit = true): It => ({ t: time, k, el: <li key={k} className="hop"><time /><span className="node"><Icon n={by === 'drop' ? 'person' : by} s={16} /></span><div className="body"><span>{title}</span>{edit && <button className="link" onClick={() => setSheet('rides')}>Change</button>}{sub && <small>{sub}</small>}</div></li> })
  const say = (r: typeof hh, to: string) => r[1] === 'walk' ? `${r[0]} min walk ${to}` : r[1] === 'drop' ? `Someone drops you, ${r[0]} min` : `${r[1] === 'bike' ? 'Your bike' : NAME[r[1]]} ${to}, ${r[0]} min${r[1] === 'bike' ? '' : `, about ${inr(r[2])}`}`
  const few = (x: number) => { const m = x % 1440; return m >= 1320 || m < 300 }, late1 = (r: typeof hh, x: number) => r[1] === 'auto' && few(x) ? 'Few autos at this hour. A cab is safer.' : ''
  const near = t.road || p.day ? 0 : nh[0], leave = t.road ? r.start : Math.min(r.start, Math.floor((r.dep - near - 5) / 5) * 5), puneBack = r.end - hh[0]
  const up5 = (x: number) => Math.ceil(x / 5) * 5, stayAt = isEarly(p) ? up5(p.out.arr + near) : Math.max(up5(p.out.arr + near), at(SAT, 0) + s.opens)
  const items: It[] = [
    line(p.out.start, 'go', 'home', 'Leave home', t.road ? `${p.out.name}. Door to door, no autos to find` : undefined),
    ...(t.road ? [] : [hop(p.out.start + .1, 'h1', hh[1], say(hh, `to ${pune}`), late1(hh, p.out.start)), line(p.out.dep, 'dep', p.out.mode, p.out.name.split(' from ')[0], `${pune}. Be there by ${clock(p.out.start + hh[0] + 5)}`)]),
    line(p.out.arr, 'arr', p.out.mode, `Reach ${name}`, !p.day && gap >= 45 ? `Room opens in ${hrs(gap)}. ${t.morning}.${s.bags ? ' They’ll keep your bags.' : ' Carry light, they can’t keep bags.'}` : isEarly(p) && !p.day ? `${s.name} ${s.late >= 1800 ? 'keeps its desk open all night' : `lets you in till ${clock(s.late)}`}` : undefined),
    ...(p.day ? [line(at(SAT, 13), 'lunch', 'food', 'Lunch, your pick', `${t.morning}. ${inr(t.food)} is kept aside.`)] : [
      ...(t.road ? [] : [chosen ? hop(stayAt - (gap >= 45 ? .1 : near - .1), 'h2', nh[1], say(nh, `to ${s.name}`), late1(nh, p.out.arr)) : hop(stayAt - .1, 'h2', walk.every(Boolean) ? 'walk' : 'auto', `Your stay is ${Math.min(...ms)}${Math.max(...ms) > Math.min(...ms) ? ` to ${Math.max(...ms)}` : ''} min away, ${walk.every(Boolean) ? 'on foot' : walk.some(Boolean) ? 'on foot or by auto' : nearStd(t, letin[0] ?? s)[1] === 'cab' ? 'by cab' : 'by auto'}`, '', false)]),
      { t: stayAt, k: 'stay', el: <li key="stay" className="stay"><time>{clock(stayAt)}</time><span className="node"><Icon n="bed" s={17} /></span><div className="body"><b>{chosen ? s.name : 'Check in'}</b><small>{chosen ? s.area : `${t.stays.filter(x => letsIn(x, p.out)).length} stays fit your times`}</small>{!wide && <button className={chosen ? 'link' : 'dark sm'} onClick={() => jump('.staysec')}>{chosen ? 'Change' : 'Choose a stay'}</button>}</div></li> },
      ...(isEarly(p) ? [line(at(SAT, 10), 'free', 'sun', 'Free morning', 'Sleep in, or add something below')] : []),
      ...Array.from({ length: SUN - SAT }, (_, i) => line(at(SAT + i, 20), 'din' + i, 'food', 'Dinner, your pick', i ? undefined : `${inr(t.food)} a day is kept aside for food`)),
      ...Array.from({ length: SUN - SAT - 1 }, (_, i) => SAT + 1 + i).filter(d => !kept.some(a => Math.floor(a.t / 1440) === d)).map(d => line(at(d, 10), 'slow' + d, 'sun', 'A free day', 'Sleep in, or add something below')),
      ...(r.start > CHECKOUT ? [line(CHECKOUT, 'out', 'bag', 'Check out', t.after)] : []),
    ]),
    ...kept.map(a => line(a.t, a.id, 'star', a.name, `${a.note}.${reachAct(t, a.id, a.note) ? ` ${reachAct(t, a.id, a.note)}.` : ''}${a.price ? ` ${inr(a.price)}` : /free/i.test(a.note) ? '' : ' Free'}`, <button className="link" onClick={() => change({ acts: p.pick.acts.filter(x => x !== a.id) }, `Skipped ${a.name}`)}>Skip</button>)),
    line(leave, 'ret', t.road ? r.mode : 'bag', 'Start back', t.road ? r.name : undefined),
    ...(t.road ? [] : [...(p.day ? [] : [hop(leave + .1, 'h3', nh[1], say(nh, `to ${stop}`), '', chosen)]), line(r.dep, 'dep2', r.mode, r.name, `From ${stop}`), hop(puneBack, 'h4', hh[1], hh[1] === 'drop' ? `Someone picks you up, ${hh[0]} min` : say(hh, 'home'), late1(hh, puneBack))]),
    line(r.end, 'home', 'home', 'Home', p.day ? `${dname(SAT + 1)} is still yours` : `${hrs(rest(p))} before work`),
  ].sort((a, b) => a.t - b.t)
  const days = Array.from({ length: MON + 1 }, (_, d) => [d, ddate(d)] as const)
  const dayOf = (i: It) => isEarly(p) && i.t <= p.out.arr + 60 && p.out.arr < at(SAT, 4) ? FRI : Math.floor(i.t / 1440)
  const main = <>
    <div className="cover"><Scene art={t.art} />{!wide && <><button className="ib solid" onClick={() => go('list')} aria-label="Back"><Icon n="back" /></button><button className="ib solid" onClick={() => setSheet('share')} aria-label="Send to friends"><Icon n="share" /></button></>}</div>
    <div className="tripin">
      <div className="triph"><span><h1>{t.name}</h1><p className="sub">{t.tag}</p></span>{wide && <button className="pill" onClick={() => setSheet('share')}><Icon n="share" s={16} />Send to friends</button>}</div>
      <div className="stats"><span><b>{hrs(Math.round(there(p) / 60) * 60)}</b>there</span><span className={late || rest(p) < 240 ? 'bad' : ''}><b>{hrs(rest(p))}</b>{p.day ? `free before ${dname(MON)}` : 'home before work'}</span><span><b>{p.day ? '1 day' : nights(p)}</b>{p.day ? '' : nights(p) > 1 ? 'nights' : 'night'}</span></div>
      <Strip p={p} big limit={p.day ? undefined : backOf(ask)} onRet={p.day || t.rets.length < 2 ? undefined : id => change({ ret: id }, `Home ${when(t.rets.find(x => x.id === id)!.end)}`)} />
      {late && <p className="hint bad">Later than {backText(ask.back)}</p>}
      <Times {...c} />
      {!p.day && <section className="staysec"><h2>{chosen ? 'Your stay' : 'Choose your stay'}</h2><Stays {...c} p={p} /></section>}
      {days.map(([d, n]) => { const x = items.filter(i => dayOf(i) === d); return x.length ? <section key={n} className="day"><h2>{n}</h2><ol>{x.map(i => i.el)}</ol></section> : null })}
      {(more.length > 0 || lost.length > 0) && <section className="also"><h2>You could also</h2>{more.map(a => { const x = clash(a, p); return <button key={a.id} onClick={() => change({ acts: [...p.pick.acts.filter(i => i !== x?.id), a.id] }, x ? `${a.name} instead of ${x.name}` : `Added ${a.name}`)}><span><b>{a.name}</b><small>{when(a.t)}. {a.note}{x && `. Replaces ${x.name}`}</small></span><em>{a.price ? inr(a.price) : 'Free'}</em></button> })}{lost.map(a => <p key={a.id}>{a.name} doesn’t fit these times.</p>)}</section>}
      {!wide && <section className="costsec"><h2>What it costs</h2><CostList p={p} n={ask.people} /></section>}
    </div>
  </>
  if (!wide) return main
  return <><TopNav /><div className="wrap trip2"><div><button className="crumb" onClick={() => go('list')}><Icon n="back" s={18} />All {noun(2)}</button>{main}</div><aside className="buy"><h2><Num v={inr(each(p, ask.people))} />{ask.people > 1 && <small> each</small>}</h2><p className="sub">Home {when(r.end)}</p><CostList p={p} n={ask.people} /><Left {...c} /><button className="cta" onClick={() => (chosen || p.day ? go('book') : document.querySelector('.stays')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))}>{chosen || p.day ? 'Review and book' : 'Choose a stay'}</button></aside></div></>
}
const Left = ({ p, ask }: PC) => { const l = ask.budget - each(p, ask.people); return <p className={'sub' + (l < 0 ? ' bad' : '')}>{l < 0 ? `${inr(-l)} over your budget` : `${inr(l)} left from your ${inr(ask.budget)}`}</p> }
const jump = (s: string) => document.querySelector(s)?.scrollIntoView({ behavior: 'smooth', block: s === '.staysec' ? 'center' : 'start' })
export function Foot(c: PC) {
  const { p, ask, go } = c, n = each(p, ask.people), l = ask.budget - n, ok = p.day || !!p.pick.stay
  return <footer className="foot"><button className="cost" onClick={() => jump('.costsec')}><b><Num v={inr(n)} />{ask.people > 1 && <i>each</i>}</b><small className={l < 0 ? 'bad' : ''}>{l < 0 ? `${inr(-l)} over` : `${inr(l)} left`}, see all</small></button><button className="cta" onClick={() => ok ? go('book') : jump('.staysec')}>{ok ? 'Review and book' : 'Choose a stay'}</button></footer>
}
