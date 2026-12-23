import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { EMPTY, plan, SAT, retOf, when, type Ask, type Pick, type Plan, type Result, setDays } from './engine'
import { read, type Key } from './read'
import { Home, Quick } from './start'
import { List } from './list'
import { Trip, Foot } from './trip'
import { Book, Done } from './book'
import { Sheets } from './sheets'
import { Guide, useDragRows } from './guide'

export type Screen = 'home' | 'quick' | 'list' | 'trip' | 'book' | 'done'
export type Ctx = {
  ask: Ask; setAsk: (a: Ask) => void; res: Result; p?: Plan; go: (s: Screen) => void; screen: Screen
  text: string; note: string; open: Key[]; say: (t: string, fresh?: boolean) => void; start: () => void
  sheet: string | null; setSheet: (s: string | null) => void; wide: boolean
  /** change the ask and keep a way back */
  learn: (a: Ask, msg: string) => void; openTrip: (p: Plan) => void
  setPlan: (p: Plan, msg?: string) => void; change: (x: Partial<Pick>, msg?: string) => void
  reveal: (k: Key) => void
  fresh: boolean; setFresh: (b: boolean) => void; restart: () => void
}
export type PC = Omit<Ctx, 'p'> & { p: Plan }
const ALL: Key[] = ['back', 'leave', 'budget', 'people', 'vibes']

const useWide = () => { const q = '(min-width: 900px)', [w, set] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, []); return w }

export function App() {
  const [screen, setScreen] = useState<Screen>('home'), [ask, putAsk] = useState<Ask>(EMPTY), [text, setText] = useState(''), [note, setNote] = useState('')
  const [open, setOpen] = useState<Key[]>(ALL), [p, setP] = useState<Plan>(), [sheet, setSheet] = useState<string | null>(null), [fresh, setFresh] = useState(true)
  const [undo, setUndo] = useState<{ msg: string; back: () => void } | null>(null)
  const [kept, setKept] = useState<Record<string, Plan>>({}), hist = useRef<{ i: number; s: Screen[] }>({ i: 0, s: ['home'] })
  const wide = useWide(), scroller = useRef<HTMLDivElement>(null), spot = useRef(0), last = useRef<Screen>('home')
  const setAsk = (a: Ask) => { putAsk(a); setUndo(null); setNote('') }
  // the phone's own back button goes back one screen
  const go = (s: Screen) => {
    const h = hist.current; setNote('')
    if (h.s[h.i] === s) return
    if (h.i && h.s[h.i - 1] === s) { history.back(); return }
    h.s = [...h.s.slice(0, h.i + 1), s]; h.i++; history.pushState({ i: h.i }, ''); setScreen(s)
  }
  const sheetOpen = useRef(false); sheetOpen.current = !!sheet
  useEffect(() => {
    history.replaceState({ i: 0 }, '')
    const f = (e: PopStateEvent) => { const h = hist.current, i = Math.min(e.state?.i ?? 0, h.s.length - 1); if (sheetOpen.current && i < h.i) { setSheet(null); history.pushState({ i: h.i }, ''); return } h.i = i; setScreen(h.s[i]) }
    addEventListener('popstate', f); return () => removeEventListener('popstate', f)
  }, [])
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = scroller.current; el?.focus({ preventScroll: true }); setSheet(null); setUndo(null)
    // coming back from a trip puts you where you were in the list
    el?.scrollTo(0, screen === 'list' && last.current === 'trip' ? spot.current : 0); last.current = screen
  }, [screen])
  useEffect(() => { if (!undo) return; let t = 0; const f = () => { t = window.setTimeout(() => document.querySelector('.toast button:focus-visible') ? f() : setUndo(null), 7000) }; f(); return () => clearTimeout(t) }, [undo])

  const say = (t: string, first?: boolean) => {
    if (!t.trim()) return
    const r = read(t, first && !wide ? EMPTY : ask), all = first ? t.trim() : [text, t.trim()].filter(Boolean).join(', ')
    const say2 = () => setNote(r.city ? 'We only start from Pune for now' : r.said.length ? '' : 'Didn’t catch that. Try “no buses” or “somewhere quiet”')
    if (screen === 'list') { if (r.said.length) learn(r.ask, `Got it, ${r.said.join(', ')}`); say2(); return }
    putAsk(r.ask); setKept({}); setText(all)
    const missing = ALL.filter(k => !(first ? r.known : [...ALL.filter(x => !open.includes(x)), ...r.known]).includes(k)); setOpen(missing)
    // enough to go on, so no more questions
    if (first && !missing.includes('back') && !missing.includes('budget') && !missing.includes('leave')) { setFresh(true); go('list') } else if (!wide || screen !== 'home') go('quick')
    say2()
  }
  const start = () => { setText(''); setNote(''); setAsk(EMPTY); setOpen(ALL); setKept({}); go('quick') }
  const learn = (a: Ask, msg: string) => { const before = ask; putAsk(a); setNote(''); setUndo({ msg, back: () => putAsk(before) }) }
  const setPlan = (q: Plan, msg?: string) => { const before = p, put = (x: Plan) => { setP(x); setKept(k => ({ ...k, [x.trip.id]: x })) }; put(q); setUndo(msg && before ? { msg, back: () => put(before) } : null) }
  const change = (x: Partial<Pick>, msg?: string) => p && setPlan({ ...p, pick: { ...p.pick, ...x } }, msg)
  const openTrip = (q: Plan) => { spot.current = scroller.current?.scrollTop ?? 0; setP(q); go('trip') }
  const restart = () => { setAsk(EMPTY); setText(''); setNote(''); setOpen(ALL); setKept({}); setFresh(true); go('home') }
  setDays(ask)
  useDragRows(!wide && window.parent !== window)
  // a trip you already changed keeps your stay and times
  const base = plan(ask), res = { ...base, plans: base.plans.map(q => { const k = kept[q.trip.id]; return k && k.trip.rets[0]?.end === q.trip.rets[0]?.end && k.trip.road?.by === q.trip.road?.by && (!q.trip.road || k.trip.fri?.dep === q.trip.fri?.dep && k.trip.sat?.dep === q.trip.sat?.dep) && !!k.day === !!ask.day && (ask.leave !== 'sat' || k.out.dep >= SAT * 1440) ? k : q }) }
  const c: Ctx = { ask, setAsk, res, p, go, screen, text, note, open, say, start, sheet, setSheet, wide, learn, openTrip, setPlan, change, fresh, setFresh, restart, reveal: k => { setOpen(o => o.includes(k) ? o : [...o, k]); setTimeout(() => document.querySelector('.ans.' + k)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60) } }

  return (
    <MotionConfig reducedMotion="user">
      <main className={'app s-' + screen}>
        <div className="scroll" ref={scroller} tabIndex={-1}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={screen} className="screen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .16 }}>
              {screen === 'home' && <Home {...c} />}
              {screen === 'quick' && <Quick {...c} />}
              {screen === 'list' && <List {...c} />}
              {screen === 'trip' && p && <Trip {...c} p={p} />}
              {screen === 'book' && p && <Book {...c} p={p} />}
              {screen === 'done' && p && <Done {...c} p={p} />}
            </motion.div>
          </AnimatePresence>
        </div>
        {screen === 'trip' && p && !wide && <Foot {...c} p={p} />}
        <AnimatePresence>{undo && !sheet && <motion.div key="u" role="status" className="toast" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}><span>{undo.msg}</span><button onClick={() => { undo.back(); setUndo(null) }}>Undo</button></motion.div>}</AnimatePresence>
        <AnimatePresence>{sheet && <Sheets key="s" {...c} />}</AnimatePresence>
        <Guide />
      </main>
    </MotionConfig>
  )
}
export const homeText = (p: Plan) => when(retOf(p).end)
