import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EMPTY, inr, each, plan, when, retOf, noun } from './engine'
import { read } from './read'
import { Icon, Logo, Slide } from './ui'
import { Scene } from './Scene'
import { Answers, Num, SayBox, useHints, useReading } from './controls'
import type { Ctx } from './App'

export const TopNav = () => <header className="topnav"><Logo /><nav aria-label="Account">{[['offer', 'Offers'], ['briefcase', 'Business'], ['ticket', 'My Trips'], ['person', 'Support']].map(([i, t]) => <span key={t}><Icon n={i} />{t}</span>)}</nav><span className="login">Log in</span></header>
const KINDS = [['flight', 'Flights', 'blue'], ['hotel', 'Hotels', 'violet'], ['bus', 'Buses', 'green'], ['train', 'Trains', 'red'], ['umbrella', 'Holidays', 'sky']] as const
type Tab = (typeof KINDS)[number][1] | 'Weekends'
const Tabs = ({ tab, set }: { tab: Tab; set: (t: Tab) => void }) => <div className="tabs" role="tablist">{[...KINDS, ['calendar', 'Weekends', 'orange'] as const].map(([i, t, c]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'sel' : ''} onClick={() => set(t)}><i className={'disc ' + c}><Icon n={i} s={18} /></i>{t}{t === 'Weekends' && <em className="new">NEW</em>}</button>)}</div>
// real things people say, from a tight budget to a bad week
const HINTS = ['Best I can do for ₹15K this weekend', 'Rough week, I just want quiet', '6 of us, 5K each, something adventurous', 'Taking my parents, easy on the knees', 'My bike, no plan, just hills', 'Just me, off Tuesday and Wednesday']
const TYPED = ['₹15K, this weekend', 'Rough week, need quiet', '6 of us, 5K each', 'Taking my parents', 'My bike, just hills']

// what you were typing stays when the screen changes size
let draft = ''
/** Type anything. What it understood shows up while you are still typing. */
function Ask({ say, start, wide, ask }: Ctx) {
  const [t, putT] = useState(draft), setT = (x: string) => { draft = x; putT(x) }, base = wide ? ask : EMPTY, r = t.trim() ? read(t, base) : null, n = r?.said.length ? plan(r.ask).plans.length : 0, hint = useHints(TYPED, !!t), [busy, reading] = useReading(1100)
  const send = (x: string) => { if (!x.trim() || busy) return; putT(x); reading(() => { draft = ''; say(x, true); if (wide) setT('') }) }
  return <form className={'askform' + (busy ? ' busy' : '')} aria-busy={busy} onSubmit={e => { e.preventDefault(); send(t) }}>
    <label className="field"><Icon n="spark" s={22} /><input aria-label="Describe your weekend. Type anything" value={t} readOnly={busy} onChange={e => setT(e.target.value)} placeholder={hint} enterKeyHint="go" /><button aria-label="Go" disabled={!t.trim() || busy}><Icon n="send" s={18} /></button></label>
    <div className="under1">{r?.said.length ? <div className="got2" role="status"><AnimatePresence mode="popLayout" initial={false}>{r.said.map(x => <motion.span key={x} layout initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .6, opacity: 0 }} transition={{ type: 'spring', stiffness: 480, damping: 26 }}><Icon n="check" s={14} />{x}</motion.span>)}</AnimatePresence><b><Num v={n} /> fit</b></div>
      : <Slide cls="hints">{HINTS.map(h => <button type="button" key={h} className="hint" onClick={() => send(h)}>{h}</button>)}</Slide>}</div>
    {!wide && <button type="button" className="dark" disabled={busy} onClick={start}>Plan my weekend</button>}
  </form>
}
/** A few weekends that work right now, one after another. */
function Show({ res, ask, openTrip }: Ctx) {
  const ps = res.plans.slice(0, 5), [i, set] = useState(0), p = ps[i % (ps.length || 1)]
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => set(x => x + 1), 3200); return () => clearInterval(t) }, [])
  if (!p) return null
  return <button type="button" className="show" onClick={() => openTrip(p)} aria-label={`${p.trip.name}, ${inr(each(p, ask.people))}, home ${when(retOf(p).end)}`}><AnimatePresence initial={false}><motion.span key={p.trip.id} className="showpic" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { delay: .6, duration: .01 } }} transition={{ duration: .6 }}><Scene art={p.trip.art} /></motion.span></AnimatePresence><span className="showtag"><b>{p.trip.name}</b> <Num v={inr(each(p, ask.people))} /><small>{ask.people === 1 ? 'for one, home' : 'each, home'} {when(retOf(p).end)}</small></span></button>
}
const OFFERS = [['hotel', 'Flat 25% off', 'on your first hotel booking', 'green'], ['bus', 'Flat 12% off', 'on your first bus booking', 'orange'], ['flight', 'Min. ₹500 off', 'on group flight bookings', 'blue']] as const
const SUBS: Record<string, string> = { Flights: 'Up to 25% off', Hotels: '30-80% off', Trains: 'Flat 10% off', Buses: 'Flat 15% off', Holidays: 'Up to 25% off' }
const Tile = ({ k, big }: { k: (typeof KINDS)[number]; big?: boolean }) => <div><i className={'disc ' + (big ? 'big ' : 'mid ') + k[2]}><Icon n={k[0]} s={big ? 26 : 22} /></i><b>{k[1]}</b><small>{SUBS[k[1]]}</small>{k[1] === 'Hotels' && <em className="new">Book at 0</em>}{k[1] === 'Holidays' && <em className="new">NEW</em>}</div>

const FORM: Record<string, [string, string, string[][]]> = {
  Flights: ['Book Domestic & International Flight Tickets', 'Enjoy hassle free flight ticket bookings at lowest airfare', [['Where from?', 'Where to?'], ['Fri, Dec 25', 'Return']]],
  Hotels: ['Book hotels', 'Stays for every kind of trip', [['Where to?'], ['Fri, Dec 25', 'Sun, Dec 27']]],
  Buses: ['Book bus tickets', 'Seater and sleeper buses across India', [['Where from?', 'Where to?'], ['Fri, Dec 25']]],
  Trains: ['Book train tickets', 'Seats on trains across India', [['Where from?', 'Where to?'], ['Fri, Dec 25']]],
  Holidays: ['Book holiday packages', 'Flights, stay and sightseeing together', [['Where from?', 'Where to?'], ['Fri, Dec 25']]],
}
const Usual = ({ tab }: { tab: Tab }) => { const [h, s, rows] = FORM[tab]; return <><h1>{h}</h1><p className="lead">{s}</p><div className="panel usual">{tab === 'Flights' && <p className="ways"><span><i className="dot on" />One way</span><span><i className="dot" />Round trip</span><span><Icon n="person" s={18} />1 Adult, Economy</span></p>}{rows.map(r => <div key={r[0]} className="pair">{r.map(x => <span key={x} className={/^\w{3}, /.test(x) ? 'set' : ''}><Icon n={/^\w{3}, |Return/.test(x) ? 'calendar' : KINDS.find(k => k[1] === tab)![0]} />{x}</span>)}</div>)}<div className="panelfoot"><span className="cta">{tab === 'Flights' ? 'Explore' : 'Search'}</span></div></div></> }

export const PhoneNav = () => <nav className="mnav" aria-label="Main">{[['home', 'Home'], ['ticket', 'My Trips'], ['briefcase', 'Work'], ['person', 'Account'], ['offer', 'Offers']].map(([i, t], n) => <span key={t} className={n ? '' : 'sel'}><Icon n={i} s={22} />{t}</span>)}</nav>
let lastTab: Tab = 'Flights'
export function Home(c: Ctx) {
  const { wide, ask, setAsk, res, go, setFresh, text, note, openTrip, screen } = c, r = text ? read(text, ask) : null, [other, setOther] = useState<Tab>(lastTab), tab: Tab = screen === 'quick' ? 'Weekends' : other
  const setTab = (t: Tab) => { if (t === 'Weekends') go('quick'); else { lastTab = t; setOther(t); go('home') } }
  if (!wide) return <>
    <header className="mhead"><Logo h={24} /><span className="mlogin">Login</span><span className="elite">Elite</span></header>
    <div className="tiles two">{[KINDS[0], KINDS[1]].map(k => <Tile key={k[1]} k={k} big />)}</div>
    <div className="tiles">{[KINDS[3], KINDS[2], KINDS[4]].map(k => <Tile key={k[1]} k={k} />)}</div>
    <section className="wk"><Show {...c} /><div className="wkin"><h1>Free this weekend?</h1><Ask {...c} /></div></section>
    <div className="ads"><div className="ad"><Scene art="city" /><i className="shade" /><span><small>Year-end trip loading!</small><b>Min. ₹500 off</b><small>on group flight bookings</small><em>CTHOLIDAY</em></span></div><div className="ad"><Scene art="palms" /><i className="shade" /><span><small>Year end getaway sale</small><b>Up to 25% off</b><small>on hotels</small><em>CTFIRST</em></span></div></div>
    <section className="offers"><h2>Top Offers</h2><div className="hints">{['For you', 'Flights', 'Hotels', 'Buses', 'Trains'].map((x, i) => <span key={x} className={'chip' + (i ? '' : ' on')}>{x}</span>)}</div><div className="offrow">{OFFERS.map(([i, a, b, k]) => <div key={a} className="off1"><i className={'disc mid ' + k}><Icon n={i} s={20} /></i><b>{a}</b><small>{b}</small><em>CTFIRST</em></div>)}</div></section>
  </>
  const show = () => { setFresh(true); go('list') }, wk = tab === 'Weekends'
  return <>
    <TopNav /><Tabs tab={tab} set={setTab} />
    <div className="wrap home2">
      {!wk ? <section><Usual tab={tab} />
        <div className="strip2"><div className="strip2pic"><Show {...c} /></div><div><h2>Free this weekend? No place in mind?</h2><Ask {...c} /></div></div>
      </section> : <section><h1>Free this weekend?</h1><p className="lead">Tell us when you are free and what you can spend. We find weekends that get you home on time.</p>
        <div className="panel"><Ask {...c} />
          {r && <p className={'got' + (r.said.length ? '' : ' no')} role="status">{r.said.length ? <><Icon n="check" s={18} />{r.said.join(', ')}</> : note}</p>}
          <Answers ask={ask} set={setAsk} open={['back', 'leave', 'budget', 'people', 'vibes']} />
          <div className="panelfoot"><button className="cta" onClick={show}>{res.plans.length ? <>See <Num v={res.plans.length} /> {noun(res.plans.length)}</> : 'See what’s possible'}</button></div>
        </div>
      </section>}
      {wk ? <aside><h2>Fits right now</h2><AnimatePresence mode="popLayout" initial={false}>{res.plans.slice(0, 6).map(p => <motion.button layout key={p.trip.id} className="mini3" onClick={() => openTrip(p)} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: .25 }}><span className="th"><Scene art={p.trip.art} /></span><span><b>{p.trip.name}</b><small>{p.trip.tag}</small><small>Home {when(retOf(p).end)}</small></span><b><Num v={inr(each(p, ask.people))} /></b></motion.button>)}</AnimatePresence>{!res.plans.length && <p className="sub">Nothing fits this yet. Try a bit more budget.</p>}</aside>
        : <aside><div className="ad"><Scene art="palms" /><i className="shade" /><span><small>Year-end sale</small><b>Up to 12% off</b><small>on flights</small><em>CTFLY</em></span></div><h2 className="mo">More offers</h2>{OFFERS.map(([i, a, b, k]) => <div key={a} className="mini3 flat"><i className={'disc mid ' + k}><Icon n={i} s={20} /></i><span><b>{a}</b><small>{b}</small></span></div>)}</aside>}
    </div>
  </>
}

/** Only what is still missing is asked, all of it on one screen. */
export function Quick(c: Ctx) {
  const { ask, setAsk, text, open, res, go, setFresh, say, note, reveal } = c, r = text ? read(text, ask) : null, bits: React.ReactNode[] = []
  if (r) { let i = 0; r.spans.forEach(s => { bits.push(text.slice(i, s.s)); const w = text.slice(s.s, s.e); bits.push(s.k === 'more' ? <mark key={s.s}>{w}</mark> : <button key={s.s} className="mark" onClick={() => reveal(s.k as Exclude<typeof s.k, 'more'>)}>{w}</button>); i = s.e }); bits.push(text.slice(i)) }
  const n = res.plans.length
  return <>
    <header className="bar"><button className="ib" onClick={() => go('home')} aria-label="Back"><Icon n="back" /></button><h1>Your {noun()}</h1></header>
    <div className="quick">
      {text ? <p className="said">{bits}</p> : <p className="sub">We filled in a usual weekend. Change what you like.</p>}
      <Answers ask={ask} set={setAsk} open={open} />
    </div>
    <div className="dock"><SayBox say={say} note={note} hint="Anything else?" /><button className="cta" onClick={() => { setFresh(true); go('list') }}>{n ? <>See <Num v={n} /> {noun(n)}</> : 'See what’s possible'}</button></div>
  </>
}
