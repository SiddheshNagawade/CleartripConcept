import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { EMPTY, plan, SAT, retOf, when, type Ask, type Pick, type Plan, type Result, setDays } from './engine'
import type { Hop } from './rides'
import { read, type Key } from './read'
import { Home, PhoneNav, Quick } from './start'
import { List } from './list'
import { Trip, Foot } from './trip'
import { Book, Done } from './book'
import { Sheets } from './sheets'
import { Pile } from './compare'
import { Guide, useDragRows } from './guide'
import { W, boot, inside, pathOf, save, titleOf } from './pages'

export type Screen = 'home' | 'quick' | 'list' | 'trip' | 'book' | 'done'
export type Ctx = {
  ask: Ask; setAsk: (a: Ask) => void; res: Result; p?: Plan; go: (s: Screen) => void; screen: Screen
  text: string; note: string; open: Key[]; say: (t: string, fresh?: boolean) => void; start: () => void
  sheet: string | null; setSheet: (s: string | null) => void; wide: boolean
  /** change the ask and keep a way back */
  learn: (a: Ask, msg: string) => void; openTrip: (p: Plan) => void
  setPlan: (p: Plan, msg?: string) => void; change: (x: Partial<Pick>, msg?: string) => void
  reveal: (k: Key) => void
  /** how you reach the station, kept for every trip */
  setHop: (h: Hop, msg: string) => void
  fresh: boolean; setFresh: (b: boolean) => void; restart: () => void
}
export type PC = Omit<Ctx, 'p'> & { p: Plan }
const ALL: Key[] = ['back', 'leave', 'budget', 'people', 'vibes']

const useWide = () => { const q = '(min-width: 900px)', [w, set] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, []); return w }

export function App() {
  const [was] = useState(boot), [screen, setScreen] = useState<Screen>(was.screen), [ask, putAsk] = useState<Ask>(was.ask), [text, setText] = useState(was.text), [note, setNote] = useState('')
  const [open, setOpen] = useState<Key[]>(was.open ?? ALL), [p, setP] = useState<Plan | undefined>(was.p), [sheet, setSheet] = useState<string | null>(null), [fresh, setFresh] = useState(was.fresh)
  const [undo, setUndo] = useState<{ msg: string; back: () => void } | null>(null)
  const [kept, setKept] = useState<Record<string, Plan>>(was.kept), hist = useRef<{ i: number; s: Screen[] }>(W.history.state?.s ?? { i: 0, s: [was.screen] })
  const wide = useWide(), scroller = useRef<HTMLDivElement>(null), spot = useRef(0), last = useRef<Screen>(screen)
  const setAsk = (a: Ask) => { putAsk(a); setUndo(null); setNote('') }
  // every screen has its own address, and the back button goes back one screen
  const go = (s: Screen, q = p) => {
    const h = hist.current; setNote('')
    if (h.s[h.i] === s) return
    if (h.i && h.s[h.i - 1] === s) { W.history.back(); return }
    h.s = [...h.s.slice(0, h.i + 1), s]; h.i++; W.history.pushState({ s: { ...h } }, '', pathOf(s, q)); setScreen(s)
  }
  const sheetOpen = useRef(false); sheetOpen.current = !!sheet
  useEffect(() => {
    W.history.replaceState({ s: { ...hist.current } }, '', pathOf(screen, p) + (inside ? W.location.search : location.search))
    const f = (e: PopStateEvent) => { const h = hist.current, to = e.state?.s as typeof h | undefined; if (!to) return; if (sheetOpen.current && to.i < h.i) { setSheet(null); W.history.forward(); return } hist.current = { ...to }; setScreen(to.s[to.i]) }
    W.addEventListener('popstate', f); return () => W.removeEventListener('popstate', f)
  }, [])
  // opened from the comparison, so going back lands on it again
  const peeked = useRef(false), peek = (q: Plan) => { openTrip(q); peeked.current = true }
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    const el = scroller.current; el?.focus({ preventScroll: true }); setSheet(screen === 'list' && last.current === 'trip' && peeked.current ? 'compare' : null); setUndo(null); if (screen !== 'trip') peeked.current = false
    // coming back from a trip puts you where you were in the list
    el?.scrollTo(0, screen === 'list' && last.current === 'trip' ? spot.current : 0); last.current = screen
  }, [screen])
  useEffect(() => { if (!undo) return; let t = 0; const f = () => { t = window.setTimeout(() => document.querySelector('.toast button:focus-visible') ? f() : setUndo(null), 7000) }; f(); return () => clearTimeout(t) }, [undo])

  const say = (t: string, first?: boolean) => {
    if (!t.trim()) return
    const r = read(t, first && screen === 'home' ? EMPTY : ask), all = first ? t.trim() : [text, t.trim()].filter(Boolean).join(', ')
    const say2 = () => setNote(r.city ? 'We only start from Pune for now' : r.said.length ? '' : 'Didn’t catch that. Try “no buses” or “somewhere quiet”')
    if (screen === 'list') { if (r.said.length) learn(r.ask, `Got it, ${r.said.join(', ')}`); say2(); return }
    putAsk(r.ask); setKept({}); setText(all)
    const missing = ALL.filter(k => !(first ? r.known : [...ALL.filter(x => !open.includes(x)), ...r.known]).includes(k)); setOpen(missing)
    // enough to go on, so no more questions
    if (first && !missing.includes('back') && !missing.includes('budget') && !missing.includes('leave')) { setFresh(true); go('list') } else go('quick')
    say2()
  }
  const start = () => { setText(''); setNote(''); setAsk(EMPTY); setOpen(ALL); setKept({}); go('quick') }
  const learn = (a: Ask, msg: string) => { const before = ask; putAsk(a); setNote(''); setUndo({ msg, back: () => putAsk(before) }) }
  const setPlan = (q: Plan, msg?: string) => { const before = p, put = (x: Plan) => { setP(x); setKept(k => ({ ...k, [x.trip.id]: x })) }; put(q); setUndo(msg && before ? { msg, back: () => put(before) } : null) }
  const change = (x: Partial<Pick>, msg?: string) => p && setPlan({ ...p, pick: { ...p.pick, ...x } }, msg)
  const setHop = (h: Hop, msg: string) => { if (!p) return; const was = ask, before = p, put = (x: Plan) => { setP(x); setKept(k => ({ ...k, [x.trip.id]: x })) }; putAsk({ ...ask, hop: h }); put({ ...p, pick: { ...p.pick, home: h } }); setUndo({ msg, back: () => { putAsk(was); put(before) } }) }
  const openTrip = (q: Plan) => { spot.current = scroller.current?.scrollTop ?? 0; setP(q); go('trip', q) }
  const restart = () => { setAsk(EMPTY); setText(''); setNote(''); setOpen(ALL); setKept({}); setFresh(true); go('home') }
  setDays(ask)
  useDragRows(!wide && inside)
  useEffect(() => { save({ ask, text, open, fresh }, p, Object.values(kept)); W.document.title = titleOf(screen, p) })
  // on a computer the planning page is part of the home page
  const planning = wide && screen === 'quick'
  // a trip you already changed keeps your stay and times
  const base = plan(ask), res = { ...base, plans: base.plans.map(q => { const k = kept[q.trip.id]; return k && k.trip.rets[0]?.end === q.trip.rets[0]?.end && k.trip.road?.by === q.trip.road?.by && (!q.trip.road || k.trip.fri?.dep === q.trip.fri?.dep && k.trip.sat?.dep === q.trip.sat?.dep) && !!k.day === !!ask.day && (ask.leave !== 'sat' || k.out.dep >= SAT * 1440) ? k : q }) }
  const c: Ctx = { ask, setAsk, res, p, go, screen, text, note, open, say, start, sheet, setSheet, wide, learn, openTrip, setPlan, change, setHop, fresh, setFresh, restart, reveal: k => { setOpen(o => o.includes(k) ? o : [...o, k]); setTimeout(() => document.querySelector('.ans.' + k)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60) } }

  return (
    <MotionConfig reducedMotion="user">
      <main className={'app s-' + screen}>
        <div className="scroll" ref={scroller} tabIndex={-1}>
            <div key={planning ? 'home' : screen} className="screen in">
              {(screen === 'home' || planning) && <Home {...c} />}
              {screen === 'quick' && !wide && <Quick {...c} />}
              {screen === 'list' && <List {...c} />}
              {screen === 'trip' && p && <Trip {...c} p={p} />}
              {screen === 'book' && p && <Book {...c} p={p} />}
              {screen === 'done' && p && <Done {...c} p={p} />}
            </div>
        </div>
        {screen === 'home' && !wide && <PhoneNav />}
        {screen === 'trip' && p && !wide && <Foot {...c} p={p} />}
        {screen === 'list' && !fresh && sheet !== 'compare' && <Pile c={c} up={!!undo} />}
        <AnimatePresence>{undo && !sheet && <motion.div key="u" role="status" className="toast" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}><span>{undo.msg}</span><button onClick={() => { undo.back(); setUndo(null) }}>Undo</button></motion.div>}</AnimatePresence>
        <AnimatePresence>{sheet && <Sheets key="s" {...c} peek={peek} />}</AnimatePresence>
        <Guide />
      </main>
    </MotionConfig>
  )
}
export const homeText = (p: Plan) => when(retOf(p).end)
