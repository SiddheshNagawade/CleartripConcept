import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { FRI, SAT, SUN, MON, at, WORK, CHECKOUT, isEarly, clock, when, hrs, retOf, stayOf, rest, there, type Plan, dname } from './engine'

const P: Record<string, ReactNode> = {
  back: <path d="M19 12H5m6-6-6 6 6 6" />, close: <path d="m6 6 12 12M18 6 6 18" />, right: <path d="m9 6 6 6-6 6" />, down: <path d="m6 9 6 6 6-6" />, check: <path d="m5 12.5 4.5 4.5L19 7.5" />, send: <path d="M12 19V5m-6 6 6-6 6 6" />,
  bus: <><rect x="4.5" y="4" width="15" height="13" rx="2.5" /><path d="M4.5 11.5h15M8 17v2.5M16 17v2.5M8 14.3h.01M16 14.3h.01" /></>,
  train: <><rect x="5.5" y="3.5" width="13" height="13.5" rx="3.5" /><path d="M5.5 11h13M9 14h.01M15 14h.01M8.5 17 6 20.5M15.5 17l2.5 3.5" /></>,
  bike: <><circle cx="5.5" cy="16.5" r="2.8" /><circle cx="18.5" cy="16.5" r="2.8" /><path d="M8.3 16.5h4.2l3-4.5h-9l-2-2h3.5M15.5 12 13.8 6.5H16.5M15.5 12c1.8.2 2.7 1 3 1.7M13.8 7.5 11 12" /></>,
  car: <><path d="M4 16.500v-4l2-5a1.500 1.500 0 0 1 1.400-1h9.200a1.500 1.500 0 0 1 1.400 1l2 5v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM4.500 12h15M7.500 14.800h.01M16.500 14.800h.01M6 17.500v1.500M18 17.500v1.500" /></>,
  cab: <><path d="M4 17v-4l2-4.500a1.500 1.500 0 0 1 1.400-1h9.200a1.500 1.500 0 0 1 1.400 1l2 4.500v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM4.500 12.500h15M7.500 15.200h.01M16.500 15.200h.01M9.500 7.500v-2.500h5v2.500M6 18v1.500M18 18v1.500" /></>,
  flight: <path d="M10.2 13.8 3.5 12l1.2-1.4 6 .2 3.9-4.3c1.2-1.3 3.4-2.3 4.3-1.5.9.9-.1 3.1-1.4 4.300l-4.3 3.9.2 6-1.4 1.2-1.8-6.600Z" />,
  bed: <path d="M3.5 18v-5.500a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V18M3.5 15.500h17M6 10.500V7.500a1.5 1.5 0 0 1 1.5-1.500h9A1.5 1.5 0 0 1 18 7.500v3" />,
  phone: <><rect x="7" y="3.5" width="10" height="17" rx="2.5" /><path d="M11 17.5h2" /></>, laptop: <><rect x="5" y="5.5" width="14" height="10" rx="1.5" /><path d="M3 18.5h18" /></>, battery: <><rect x="3" y="8" width="16" height="8.500" rx="2.5" /><path d="M21 11v2.500M6 11v2.500M9 11v2.500M12 11v2.500M15 11v2.500" /></>,
  home: <path d="M4 11.5 12 5l8 6.500V19a1 1 0 0 1-1 1h-4.500v-5h-5v5H5a1 1 0 0 1-1-1Z" />,
  food: <path d="M7 4v6.500M4.8 4v4a2.2 2.2 0 0 0 4.4 0V4M7 10.500V20M16.5 20v-7M16.5 13c-1.5 0-2.5-1.5-2.5-4.500S15.5 4 16.5 4Z" />,
  auto: <><path d="M4.600 16.200H3.500V8.800c0-2.300 1.400-3.800 3.700-3.800h6.300c2 0 3.300.9 4 2.800l2.900 5.400v3h-1.300M14.700 16.200H9.200M3.500 11.200h5.300v5M13.300 5v7.200h6.600" /><circle cx="6.900" cy="17" r="2.100" /><circle cx="17" cy="17" r="2.100" /></>,
  walk: <><circle cx="13" cy="4.8" r="1.6" /><path d="m8 12 2-3.5 3.5-.5 1.5 3 2.5 1M11.5 11l-1 4 3 2 .5 3.500M10.3 15.5 8 20" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100" /></>,
  star: <path d="m12 4.5 2.3 4.8 5.2.7-3.8 3.7.9 5.200L12 16.400l-4.6 2.5.9-5.200L4.5 10l5.2-.7Z" />,
  bag: <><rect x="5" y="8.5" width="14" height="11" rx="2" /><path d="M9 8.500V6.500a1.5 1.5 0 0 1 1.5-1.500h3A1.5 1.5 0 0 1 15 6.500v2" /></>,
  hotel: <path d="M5 20V5.500a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1V20M3.5 20h17M9 8.500h.01M15 8.500h.01M9 12h.01M15 12h.01M10.5 20v-4h3v4" />, spark: <path d="M12 4c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z" />, share: <path d="M12 14V4.500M8.5 8 12 4.5 15.5 8M6 12v6.500a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V12" />, warn: <path d="M12 9v4.500M12 16.500h.01M10.7 5 3.8 17a1.5 1.5 0 0 0 1.3 2.300h13.800a1.5 1.5 0 0 0 1.3-2.300L13.3 5a1.5 1.5 0 0 0-2.6 0Z" />, briefcase: <><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M9 8V6.500A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.500V8M4 13h16" /></>,
}
Object.assign(P, {
  pin: <path d="M9 4h6l-1 5.5 3.5 3.500v2h-11v-2L10 9.500ZM12 15v5" />, dots: <path d="M12 5.500h.01M12 12h.01M12 18.500h.01" strokeWidth="2.8" />, person: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.500c.6-4 3.4-5.5 7-5.500s6.4 1.5 7 5.5" /></>, clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7.500V12l3 2" /></>, rupee: <path d="M7 5h10M7 9h10M7 5h3.500c5 0 5 8 0 8H7l7 6.5" />, calendar: <><rect x="4.5" y="5.5" width="15" height="14" rx="2" /><path d="M4.5 10h15M8.5 3.500v3.500M15.5 3.500v3.5" /></>, minus: <path d="M6 12h12" />, plus: <path d="M6 12h12M12 6v12" />, offer: <><circle cx="12" cy="12" r="8" /><path d="m9 15 6-6M9.5 9.500h.01M14.5 14.500h.01" /></>, ticket: <path d="M4 8.500h16v2.500a1.5 1.5 0 0 0 0 3v2.500H4V14a1.5 1.5 0 0 0 0-3ZM14 8.500v8" />, umbrella: <path d="M12 4v16M4.5 12a7.5 7.5 0 0 1 15 0ZM12 20a2 2 0 0 0 3.5 0" />, undo: <path d="M8 6 4.5 9.5 8 13M4.5 9.500H14a5 5 0 0 1 0 10h-3" />,
})
export const Logo = ({ h = 24 }: { h?: number }) => <svg height={h} viewBox="0 0 310 65" fill="#FF4F17" role="img" aria-label="Cleartrip"><path d="M249.469 16.3906C243.189 16.3906 240.039 19.1706 240.039 25.4606V49.1506H247.469V25.8206C247.469 23.7506 248.399 22.7506 250.539 22.7506H257.039V16.3906H249.469Z" /><path d="M264.891 1.59961C262.461 1.59961 260.461 3.59961 260.461 6.09961C260.461 8.59961 262.461 10.5296 264.891 10.5296C267.321 10.5296 269.391 8.52961 269.391 6.09961C269.391 3.66961 267.391 1.59961 264.891 1.59961Z" /><path d="M268.61 16.2402H261.25V49.0902H268.61V16.2402Z" /><path d="M121.289 42.8804C119.149 42.8804 118.219 42.3104 118.219 40.1704V1.65039H110.789V40.1704C110.789 46.6704 114.429 49.2404 120.139 49.2404H124.069V42.8804H121.289Z" /><path d="M209.119 16.2695C202.839 16.2695 199.689 19.0495 199.689 25.3395V49.1195H207.119V25.6995C207.119 23.6295 208.049 22.6295 210.189 22.6295H216.689V16.2695H209.119Z" /><path d="M228.33 16.2998V8.08984H220.9V40.0798C220.9 46.2898 224.11 49.1498 230.33 49.1498H235.9V42.7898H231.4C229.4 42.7898 228.33 42.0798 228.33 40.0798V22.6598H235.9V16.2998H228.33Z" /><path d="M274.82 16.5006V63.3706H282.25V46.3006C284.91 48.1406 288.13 49.2306 291.6 49.2306C300.67 49.2306 308.02 41.8806 308.02 32.8106C308.02 23.7406 300.67 16.3906 291.6 16.3906C288.12 16.3906 284.9 17.4806 282.25 19.3206V16.5006H274.82ZM282.25 32.8106C282.25 27.6406 286.44 23.4606 291.6 23.4606C296.76 23.4606 300.95 27.6506 300.95 32.8106C300.95 37.9706 296.76 42.1606 291.6 42.1606C286.44 42.1606 282.25 37.9706 282.25 32.8106Z" /><path d="M156.92 32.1006C156.92 22.1006 150.21 16.3906 141.42 16.3906C131.57 16.3906 125.5 23.2506 125.5 32.7406C125.5 42.2306 132.21 49.2406 141.57 49.2406C149.85 49.2406 154.21 45.5306 156.28 39.3906H148.28C147.07 41.7506 144.78 42.8206 141.42 42.8206C136.99 42.8206 133.35 40.0406 133.07 35.0406H156.78C156.92 33.4706 156.92 32.7506 156.92 32.1106V32.1006ZM133.14 29.7406C133.78 25.3806 136.85 22.7406 141.64 22.7406C146.43 22.7406 149.07 25.2406 149.49 29.7406H133.14Z" /><path d="M98.8005 37.9506C97.5905 41.3806 95.3005 42.8106 91.8705 42.8106C86.2305 42.8106 83.8005 38.3806 83.8005 32.7406C83.8005 27.1006 86.5805 22.7406 92.0105 22.7406C95.4405 22.7406 97.7205 24.5306 98.7905 27.6006H106.72C104.86 20.1006 99.2905 16.3906 91.8705 16.3906C81.8705 16.3906 76.2305 23.5306 76.2305 32.7406C76.2305 42.7406 82.8705 49.2406 91.8705 49.2406C100.87 49.2406 105.22 44.1706 106.72 37.9606H98.7905L98.8005 37.9506Z" /><path d="M56.6095 17.7393C44.1095 26.8793 33.3295 38.8793 23.6895 48.9493C22.9795 49.6593 22.0495 50.1593 21.0495 50.1593C19.8395 50.1593 18.9095 49.4493 18.0495 48.1593C15.5495 44.4493 11.7695 35.4493 10.0495 31.5193C8.68954 28.3093 9.40954 25.6593 12.6195 24.3093C15.8295 23.0193 19.3995 22.8093 20.2595 26.4493C20.2595 26.4493 21.8995 32.8093 22.3995 34.6593C32.3295 25.4493 44.5395 15.6693 54.8895 9.66929C52.3195 4.80929 47.2495 1.5293 41.4695 1.5293H16.9795C8.54954 1.5293 1.76953 8.30929 1.76953 16.6693V41.2293C1.76953 49.5793 8.54954 56.3693 16.9795 56.3693H41.4695C49.8195 56.3693 56.6095 49.5893 56.6095 41.2293V17.7393Z" /><path d="M186.059 16.5006V19.3206C183.399 17.4806 180.179 16.3906 176.709 16.3906C167.639 16.3906 160.289 23.7406 160.289 32.8106C160.289 41.8806 167.639 49.2306 176.709 49.2306C180.189 49.2306 183.409 48.1406 186.059 46.3006V49.0906H193.489V16.5006H186.059ZM176.709 42.1606C171.539 42.1606 167.359 37.9706 167.359 32.8106C167.359 27.6506 171.549 23.4606 176.709 23.4606C181.869 23.4606 186.059 27.6506 186.059 32.8106C186.059 37.9706 181.869 42.1606 176.709 42.1606Z" /></svg>
export const Icon = ({ n, s = 20 }: { n: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>

export function Sheet({ title, onClose, children, cls = '' }: { title: string; onClose: () => void; children: ReactNode; cls?: string }) {
  const ref = useRef<HTMLDivElement>(null), from = useRef<Element | null>(null)
  useEffect(() => {
    from.current = document.activeElement
    ref.current?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !ref.current) return
      const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input')], a = f[0], z = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) { e.preventDefault(); z?.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus() }
    }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); (from.current as HTMLElement | null)?.focus?.() }
  }, [])
  return (
    <motion.div className="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} onClick={onClose}>
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={'sheet ' + cls} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 34, stiffness: 360 }} onClick={e => e.stopPropagation()}>
        <header><h2>{title}</h2><button className="ib" onClick={onClose} aria-label="Close"><Icon n="close" /></button></header>
        <div className="sheetbody">{children}</div>
      </motion.div>
    </motion.div>
  )
}

/** The weekend as one strip of hours. Drag the home marker and the plan follows. */
export function Strip({ p, big, onRet, limit }: { p: Plan; big?: boolean; onRet?: (id: string) => void; limit?: number }) {
  const r = retOf(p), s = stayOf(p), a0 = isEarly(p) ? at(FRI, 17) : p.out.start < at(SAT, 0) ? at(FRI, 19) : at(SAT, 3)
  const z = WORK, x = (t: number) => ((Math.min(z, Math.max(a0, t)) - a0) / (z - a0)) * 100
  const open = p.day ? r.start : isEarly(p) ? p.out.arr : Math.max(p.out.arr, at(SAT, 0) + s.opens), shut = Math.min(CHECKOUT, r.start)
  const seg = (k: string, f: number, t: number, key: string) => <i key={key} className={'sg ' + k} style={{ left: x(f) + '%', width: Math.max(0, x(t) - x(f)) + '%' }} />
  const bar = useRef<HTMLDivElement>(null), rets = p.day ? [r] : p.trip.rets, i = rets.indexOf(r)
  const drag = (cx: number) => {
    const b = bar.current!.getBoundingClientRect(), t = a0 + ((cx - b.left) / b.width) * (z - a0)
    const n = rets.reduce((m, q) => Math.abs(q.end - t) < Math.abs(m.end - t) ? q : m, rets[0])
    if (n.id !== r.id) { navigator.vibrate?.(8); onRet!(n.id) }
  }
  const label = `${hrs(there(p))} there, home ${when(r.end)}, ${hrs(rest(p))} at home before work`
  return (
    <div className={big ? 'strip big' : 'strip'} role={big ? undefined : 'img'} aria-label={big ? undefined : label}>
      {big && <div className="days" aria-hidden="true">{Array.from({ length: MON + 1 }, (_, d) => [d, dname(d).slice(0, 3)] as const).map(([d, n]) => { const f = Math.max(a0, at(d, 0)); const t = Math.min(z, at(d + 1, 0)); return t - f > 200 ? <span key={n} style={{ left: x(f) + '%' }}>{n}</span> : null })}</div>}
      <div className="bar" ref={bar}>
        {seg('go', p.out.start, p.out.arr, 'a')}
        {p.day ? seg('out', p.out.arr, r.start, 'b') : <>{seg('out', p.out.arr, open, 'b')}{seg('in', open, shut, 'c')}{seg('out', shut, r.start, 'd')}</>}
        {seg('go', r.start, r.end, 'e')}{seg('rest', r.end, WORK, 'f')}
        {big && limit && <b className="limit" style={{ left: x(limit) + '%' }} aria-hidden="true" />}
        {big && onRet && rets.length > 1 && (
          <button className="knob" style={{ left: x(r.end) + '%' }} role="slider" aria-label="When you get home" aria-valuemin={0} aria-valuemax={rets.length - 1} aria-valuenow={i} aria-valuetext={label}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e.clientX) }}
            onKeyDown={e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; const n = rets[i + d]; if (d) e.preventDefault(); if (d && n) onRet(n.id) }}><Icon n="home" s={16} /></button>
        )}
      </div>
      {big && <div className="key"><span><i className="sg go" />Travel</span><span><i className="sg out" />{p.day ? 'There' : 'There, no room'}</span>{!p.day && <span><i className="sg in" />Room is yours</span>}<span><i className="sg rest" />Home</span></div>}
    </div>
  )
}
export { clock }

/** A row that slides sideways. Its edges fade only where there is more to see. */
export function Slide({ cls, children }: { cls: string; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null), [at, set] = useState({ l: false, r: false })
  useEffect(() => {
    const e = el.current!, f = () => set(o => { const l = e.scrollLeft > 4, r = e.scrollLeft + e.clientWidth < e.scrollWidth - 4; return o.l === l && o.r === r ? o : { l, r } })
    f(); e.addEventListener('scroll', f, { passive: true }); const w = new ResizeObserver(f); w.observe(e); return () => { e.removeEventListener('scroll', f); w.disconnect() }
  }, [])
  const by = (n: number) => el.current?.scrollBy({ left: n * el.current.clientWidth * .7, behavior: 'smooth' })
  return <div className="slide"><div ref={el} className={cls + (at.l ? ' fl' : '') + (at.r ? ' fr' : '')}>{children}</div>
    {at.l && <button type="button" className="nudge2 l" tabIndex={-1} aria-hidden="true" onClick={() => by(-1)}><Icon n="right" s={16} /></button>}{at.r && <button type="button" className="nudge2 r" tabIndex={-1} aria-hidden="true" onClick={() => by(1)}><Icon n="right" s={16} /></button>}</div>
}
