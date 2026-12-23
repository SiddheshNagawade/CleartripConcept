import { useEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValue } from 'framer-motion'
import { MODES, SUN, MON, OWN, VIBES, at, because, each, hrs, inr, nights, plan, reasons, rest, retOf, ride, there, trip, waysOut, when, type Ask, type Dropped, type Plan, type Reason, noun, dname, isWeekend, SAT, FRI } from './engine'
import { Icon, Logo } from './ui'
import { Scene } from './Scene'
import { Num, PICK, SayBox, backText, fromOf, goText, sortText } from './controls'
import type { Ctx } from './App'

const OPEN = 168
const ppl = (n: number) => `${n} ${n > 1 ? 'people' : 'person'}`
const Noun = () => noun() === 'trip' ? 'Trip' : 'Weekend'
const NONE = { hills: 'No hill trip', beach: 'No beach', old: 'No old place', city: 'No city', thrill: 'No adventure trip' }
let nudged = false, checked = ''

function SwipeCard({ p, all, c, first }: { p: Plan; all: Plan[]; c: Ctx; first: boolean }) {
  const { ask, learn, openTrip, wide } = c, id = p.trip.id, pinned = ask.pins.includes(id)
  const x = useMotionValue(0), [open, setOpen] = useState(false), [why, setWhy] = useState(false), moved = useRef(false), box = useRef<HTMLDivElement>(null)
  const to = (n: number) => { setOpen(n < 0); animate(x, n, { type: 'spring', stiffness: 420, damping: 38 }) }
  // the first card moves a little once, so people find out it can
  useEffect(() => { if (!first || nudged || wide) return; nudged = true; const t = setTimeout(() => animate(x, [0, -64, 0], { duration: 1.1, times: [0, .45, 1], ease: 'easeInOut' }), 700); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!open) return; const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) to(0) }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f) }, [open])
  const pin = () => { to(0); c.setAsk({ ...ask, pins: pinned ? ask.pins.filter(i => i !== id) : [...ask.pins, id] }) }
  const ask4 = () => { to(0); setWhy(true) }
  const drop = (r?: Reason) => { setTimeout(() => document.querySelector<HTMLElement>('.toast button')?.focus({ preventScroll: true }), 60); learn({ ...ask, ...(r?.patch ?? {}), hide: [...ask.hide, id], pins: ask.pins.filter(i => i !== id) }, r?.also ? `${p.trip.name} is gone, and ${r.also} more like it` : `${p.trip.name} is gone`) }
  return (
    <motion.div ref={box} layout="position" className={'swipe' + (pinned ? ' pinned' : '') + (why ? ' asking' : '')} initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -120 }} transition={{ duration: .22 }}>
      <div className="behind" aria-hidden={!open}><button tabIndex={open ? 0 : -1} onClick={pin}><Icon n="pin" s={22} />{pinned ? 'Unpin' : 'Pin'}</button><button tabIndex={open ? 0 : -1} className="rm" onClick={ask4}><Icon n="close" s={22} />Remove</button></div>
      <motion.article className="card" style={{ x }} drag={why || wide ? false : 'x'} dragDirectionLock dragConstraints={{ left: -OPEN, right: 0 }} dragElastic={{ left: .4, right: 0 }} dragMomentum={false}
        onDragStart={() => { moved.current = true }} onDragEnd={(_, i) => { const n = x.get(); if (n < -OPEN - 40) ask4(); else to(n < -60 || i.velocity.x < -400 ? -OPEN : 0); setTimeout(() => { moved.current = false }, 60) }}>
        <button className="cardhit" onClick={() => { if (moved.current) return; if (open) to(0); else openTrip(p) }}>
          <span className="pic"><Scene art={p.trip.art} />{pinned && <em className="pinmark"><Icon n="pin" s={14} />Pinned</em>}</span>
          <span className="info">
            <span className="row"><b className="nm">{p.trip.name}</b><b className="pr"><Num v={inr(each(p, ask.people))} /></b></span>
            <span className={'why' + (rest(p) < 240 ? ' bad' : '')}>{because(p, all, ask)}</span>
            <span className="facts"><span><Icon n={p.out.mode} s={16} />{hrs(ride(p))}</span><span><Icon n="clock" s={16} />{Math.round(there(p) / 60)} h there</span><span><Icon n="home" s={16} />{when(retOf(p).end)}</span></span>
            <small className="incl">{ask.people > 1 ? 'Each. ' : ''}{p.trip.road ? OWN[p.trip.road.by].cost : p.out.mode === 'bus' ? 'Bus' : p.out.mode === 'train' ? 'Train' : 'Flight'} both ways{p.day ? '' : `, ${nights(p)} night${nights(p) > 1 ? 's' : ''}`}{p.trip.road ? ' and food' : ', food and autos'}</small>
          </span>
        </button>
        {wide ? <span className="tools"><button className={pinned ? 'on' : ''} aria-pressed={pinned} aria-label={`Pin ${p.trip.name}`} title={pinned ? 'Unpin' : 'Pin to compare'} onClick={pin}><Icon n="pin" s={18} /></button><button aria-label={`Remove ${p.trip.name}`} title="Not this one" onClick={ask4}><Icon n="close" s={18} /></button></span>
          : <button className="more3" aria-label={`Options for ${p.trip.name}`} aria-expanded={open} onClick={() => to(open ? 0 : -OPEN)}><Icon n="dots" s={20} /></button>}
        <AnimatePresence>{why && <Why key="w" p={p} rs={reasons(p, all, ask)} drop={drop} close={() => setWhy(false)} />}</AnimatePresence>
      </motion.article>
    </motion.div>
  )
}
function Why({ p, rs, drop, close }: { p: Plan; rs: Reason[]; drop: (r?: Reason) => void; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return <motion.div ref={ref} tabIndex={-1} role="group" aria-label={`Why not ${p.trip.name}?`} className="whybox" onKeyDown={e => e.key === 'Escape' && close()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .15 }}>
    <header><b>Why not {p.trip.name}?</b><button className="ib" aria-label="Keep it" onClick={close}><Icon n="close" s={20} /></button></header>
    <div className="chips">{rs.map(r => <button key={r.t} className="chip" onClick={() => drop(r)}>{r.t}{r.also > 0 && <small>{r.also} more</small>}</button>)}</div>
    <button className="link" onClick={() => drop()}>Just remove it</button>
  </motion.div>
}

function Checking({ c, done }: { c: Ctx; done: () => void }) {
  const lines = [...c.res.dropped.map(d => `${d.trip.name}, ${d.why.charAt(0).toLowerCase()}${d.why.slice(1)}`), ...c.res.plans.map(p => `${p.trip.name}, home ${when(retOf(p).end)}`)].slice(0, 6)
  const [n, set] = useState(0), down = !navigator.onLine || new URLSearchParams(location.search).has('offline'), [fail, setFail] = useState(false)
  useEffect(() => { if (fail) return; const t = setTimeout(() => { if (down && n >= Math.min(2, lines.length - 1)) setFail(true); else if (n >= lines.length - 1) done(); else set(n + 1) }, 420); return () => clearTimeout(t) }, [n, fail])
  if (fail) return <div className="err" role="alert"><h2>Bus and train times didn’t load</h2><p>Your answers are safe. We don’t guess times, one wrong bus can ruin the plan.</p><button className="cta" onClick={() => { if (new URLSearchParams(location.search).has('offline')) history.replaceState(null, '', location.pathname); set(0); setFail(false) }}>Try again</button></div>
  return <div role="status"><p className="checking"><Icon n="spark" s={20} /><span key={n}>{lines[n] ?? 'Checking times'}</span></p><div className="grid">{[0, 1, 2, 3].map(i => <div key={i} className="skel"><i /><b /><b /></div>)}</div></div>
}

export function List(c: Ctx) {
  const { ask, setAsk, res, go, say, note, wide, fresh, setFresh, learn, openTrip } = c, [more, setMore] = useState(false), [pop, setPop] = useState<string | null>(null), flip = (k: string) => setPop(x => x === k ? null : k)
  // the same answers don’t need checking twice
  const key = JSON.stringify({ ...ask, pins: [], hide: [] }), again = fresh && key === checked, wait = fresh && !again
  useEffect(() => { if (again) setFresh(false) }, [again])
  const set = (a: Ask, m: string) => learn(a, m)
  const n = res.plans.length, best = res.plans.slice(0, wide ? 4 : 3), others = res.plans.slice(best.length), gone = ask.hide.map(trip)
  const pills: [string, string, boolean][] = [['sort', sortText(ask), !!ask.sort], ['back', `${when(fromOf(ask))} to ${when(ask.back ?? at(SUN, 21))}`, ask.back !== null || !!ask.leave || !isWeekend()], ['budget', `Under ${inr(ask.budget)}`, true], ['people', ppl(ask.people), ask.people > 1], ['go', goText(ask.own), !!ask.own], ['ride', ask.max ? `Ride under ${hrs(ask.max)}` : 'Ride time', !!ask.max], ['vibes', ask.vibes.length ? ask.vibes.map(v => VIBES.find(x => x.v === v)!.t).join(', ') : 'Kind of place', !!ask.vibes.length]]
  const learned: [string, Ask][] = [...ask.no.map((m): [string, Ask] => [`No ${MODES[m]}`, { ...ask, no: ask.no.filter(x => x !== m) }]), ...(ask.hop && !ask.own && ask.hop !== 'auto' ? [[{ cab: 'Cab to the station', bike: 'Bike to the station', drop: 'Dropped at the station', walk: '', auto: '' }[ask.hop], { ...ask, hop: undefined }] as [string, Ask]] : []), ...(ask.quiet ? [['Not crowded', { ...ask, quiet: undefined }] as [string, Ask]] : []), ...(ask.easy ? [['Less walking', { ...ask, easy: undefined }] as [string, Ask]] : []), ...ask.not.map((v): [string, Ask] => [`No ${VIBES.find(x => x.v === v)!.t.toLowerCase()}`, { ...ask, not: ask.not.filter(x => x !== v) }]), ...(ask.day ? [[`Only ${dname(SAT)}`, { ...ask, day: undefined }] as [string, Ask]] : [])]
  const fix = (d: Dropped): [string, Ask] | null => d.kind === 'route' && ask.own ? ['By bus or train', { ...ask, own: undefined }] : d.kind === 'route' || d.kind === 'filter' ? null : d.kind === 'money' ? [`Add ${inr(Math.ceil(d.over! / 100) * 100)}`, { ...ask, budget: ask.budget + Math.ceil(d.over! / 100) * 100 }] : ask.day ? null : !d.trip.sat && ask.leave === 'sat' ? [`Leave ${dname(FRI)}`, { ...ask, leave: 'fri' }] : d.trip.rets[0].end > at(MON, 0) ? [`Return ${dname(MON)}`, { ...ask, back: at(MON, 9) }] : ['Return later', { ...ask, back: at(SUN, 23, 59) }]
  const Pop = pop ? PICK[pop][1] : null
  const held = [...ask.pins, ...(ask.lead ?? [])]
  const lostPins = res.dropped.filter(d => held.includes(d.trip.id) && !(d.trip.id === 'goabus' && held.includes('goa')))
  const cards = (ps: Plan[], first?: boolean) => <div className="grid"><AnimatePresence mode="popLayout" initial={false}>{ps.map((p, i) => <SwipeCard key={p.trip.id} p={p} all={res.plans} c={c} first={!!first && !i} />)}</AnimatePresence></div>
  return <>
    <div className="listtop">
      {wide ? <header className="dhead"><button onClick={() => go('home')} aria-label="Cleartrip home"><Logo /></button><div className="seg"><button onClick={() => go('home')}><Icon n="calendar" />{Noun()} from Pune</button><button onClick={() => flip('back')}><Icon n="home" />{backText(ask.back)}</button><button onClick={() => flip('people')}><Icon n="person" />{ppl(ask.people)}</button></div><span className="login">Log in / Sign up</span></header>
        : <header className="mpill"><button className="ib" aria-label="Back" onClick={() => go(c.text || c.open.length ? 'quick' : 'home')}><Icon n="back" /></button><button className="mt" onClick={() => flip('back')}><b>{Noun()} from Pune</b><small>Home by {backText(ask.back)}, {ppl(ask.people)}</small></button></header>}
      <div className="filterrow"><div className="pills" role="group" aria-label="Filters">{pills.map(([k, t, on]) => <button key={k} className={'pill' + (on ? ' on' : '') + (pop === k ? ' open' : '')} aria-expanded={pop === k} onClick={() => flip(k)}>{t}<Icon n="down" s={16} /></button>)}{learned.map(([t, a]) => <button key={t} className="pill learnt" onClick={() => set(a, `${t} is off`)} aria-label={`Remove filter ${t}`}>{t}<Icon n="close" s={14} /></button>)}</div>{wide && <SayBox say={say} note={note} hint="Tell us more, like “no buses”" />}</div>
      <AnimatePresence initial={false}>{pop && <motion.div key={pop} className="popwrap" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .22 }}><div className="pop" role="group" aria-label={PICK[pop][0]}><header><h3>{PICK[pop][0]}</h3><button className="link" onClick={() => setPop(null)}>Done</button></header>{Pop && <Pop ask={ask} set={setAsk} />}</div></motion.div>}</AnimatePresence>
    </div>
    <div className="wrap results">
      {wait ? <Checking c={c} done={() => { checked = key; setFresh(false) }} /> : !n ? <div className="none"><h1>Nothing fits this yet</h1><p className="sub">{waysOut(ask).length > 1 ? 'Any one of these fixes it.' : 'This fixes it.'}</p>{waysOut(ask).map(w => <button key={w.title} className="opt" onClick={() => set(w.ask, w.title)}><span><b>{w.title}</b><small>{w.sub}</small></span><Icon n="right" s={18} /></button>)}</div> : <>
        <h1><Num v={n} /> {noun(n)} that {n > 1 ? 'get' : 'gets'} you home on time</h1>
        {ask.vibes.length > 0 && !res.plans.some(p => ask.vibes.includes(p.trip.vibe)) && <p className="tellme">{NONE[ask.vibes[0]]} fits these answers. Here’s what does.</p>}
        {lostPins.map(d => <p key={d.trip.id} className="tellme">{d.trip.name} is out. {d.why}.</p>)}
        {!wide && !gone.length && <p className="sub swipehint">Slide a card left. Pin the ones you like, remove the ones you don’t.</p>}
        {cards(best, true)}
        {others.length > 0 && <><h2>More that fit</h2>{cards(others)}</>}
      </>}
      {!wait && (res.dropped.length > 0 || gone.length > 0) && <section className="didnt"><button aria-expanded={more} onClick={() => setMore(!more)}><span>{gone.length ? 'Removed and didn’t fit' : 'Didn’t fit'} <small>{gone.length + res.dropped.length}</small></span><i className={more ? 'up' : ''}><Icon n="down" /></i></button>
        {more && <ul>{gone.map(t => <li key={'g' + t.id}><span><b>{t.name}</b><small>You removed it</small></span><button className="link" onClick={() => set({ ...ask, hide: ask.hide.filter(x => x !== t.id) }, `${t.name} is off your removed list`)}>Bring back</button></li>)}{res.dropped.map(d => { const f = fix(d); return <li key={d.trip.id}><span><b>{d.trip.name}</b><small>{d.why}</small></span>{f && <button className="link" onClick={() => set(f[1], f[0])}>{f[0]}</button>}</li> })}</ul>}
      </section>}
    </div>
    {!wide && !wait && <div className="float"><SayBox say={say} note={note} hint="Tell us more, like “no buses”" /></div>}
  </>
}
