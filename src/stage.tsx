import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { Icon } from './ui'

const W = 390, H = 844, TOP = 47, EDGE = 12, WIDE = 1180
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const last = () => { try { return sessionStorage.getItem('view') === 'computer' ? 0 : 1 } catch { return 1 } }

/** One screen for both views. It really changes size, so the page rearranges itself on the way. */
export function Stage() {
  const [phone, setPhone] = useState(() => !!last())
  const box = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null), page = useRef<HTMLIFrameElement>(null), at = useRef(last()), run = useRef<{ stop: () => void } | null>(null)
  // t is 1 for the phone and 0 for the computer
  const draw = (t: number) => {
    // a small window still gets the full computer page, only drawn smaller
    const full = Math.max(innerWidth, WIDE), z = innerWidth / full, e = box.current!, s = mix(z, Math.min(1, (innerHeight - 40) / (H + EDGE * 2)), t), b = EDGE * Math.min(1, t * 4)
    at.current = t
    e.style.width = `${mix(full, W, t) + b * 2}px`; e.style.height = `${mix(innerHeight / z, H, t) + b * 2}px`
    e.style.borderWidth = `${b}px`; e.style.borderRadius = `${mix(0, 58, Math.min(1, t * 1.6))}px`
    e.style.transform = `translate(-50%,-50%) scale(${s})`; e.style.boxShadow = t ? `0 24px 60px rgba(26,26,26,${.2 * t})` : 'none'
    top.current!.style.opacity = bar.current!.style.opacity = `${Math.max(0, t * 3 - 2)}`; top.current!.style.height = `${TOP}px`
  }
  useEffect(() => { draw(at.current); const f = () => draw(at.current); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const flip = () => {
    const to = phone ? 0 : 1; setPhone(!phone); page.current?.contentWindow?.focus()
    try { sessionStorage.setItem('view', to ? 'phone' : 'computer') } catch { /* private window */ }
    run.current?.stop()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(to)
    run.current = animate(at.current, to, { duration: 1.3, ease: [.6, 0, .2, 1], onUpdate: draw })
  }
  return <div className="stage">
    <div className="case" ref={box}><iframe ref={page} title="Weekend planner" src={'/?app' + location.search.replace('?', '&')} /><div className="status" ref={top} aria-hidden="true"><b>9:41</b><i /><span><Icon n="battery" s={22} /></span></div><u className="homebar" ref={bar} aria-hidden="true" /></div>
    <button className="view" onClick={flip} aria-label={phone ? 'See it on a computer' : 'See it on a phone'}><Icon n={phone ? 'laptop' : 'phone'} s={20} /><span>{phone ? 'Computer view' : 'Phone view'}</span></button>
  </div>
}
