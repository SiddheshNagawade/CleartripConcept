import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { Icon } from './ui'

const W = 390, H = 804, TOP = 40, EDGE = 12
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** One screen for both views. It really changes size, so the page rearranges itself on the way. */
export function Stage() {
  const [phone, setPhone] = useState(false), [hello, setHello] = useState(true)
  const box = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null), page = useRef<HTMLIFrameElement>(null), at = useRef(0)
  const draw = (t: number) => {
    at.current = t; const e = box.current!, s = mix(1, Math.min(1, (innerHeight - 40) / (H + TOP + EDGE * 2)), t), b = EDGE * Math.min(1, t * 4)
    e.style.width = `${mix(innerWidth, W, t) + b * 2}px`; e.style.height = `${mix(innerHeight, H + TOP, t) + b * 2}px`
    e.style.borderWidth = `${b}px`; e.style.borderRadius = `${mix(0, 56, Math.min(1, t * 1.6))}px`
    e.style.transform = `translate(-50%,-50%) scale(${s})`; e.style.boxShadow = t ? `0 24px 60px rgba(26,26,26,${.2 * t})` : 'none'
    top.current!.style.height = `${TOP * t}px`; top.current!.style.opacity = `${Math.max(0, t * 3 - 2)}`
  }
  useEffect(() => { draw(0); const f = () => draw(at.current); addEventListener('resize', f); const t = setTimeout(() => setHello(false), 9000); return () => { removeEventListener('resize', f); clearTimeout(t) } }, [])
  const flip = () => {
    const to = phone ? 0 : 1; setPhone(!phone); page.current?.contentWindow?.focus()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(to)
    run.current?.stop(); run.current = animate(at.current, to, { duration: 1.3, ease: [.6, 0, .2, 1], onUpdate: draw })
  }
  const run = useRef<{ stop: () => void } | null>(null)
  return <div className="stage">
    <div className="case" ref={box}><div className="status" ref={top} aria-hidden="true"><b>9:41</b><i /><span><Icon n="battery" s={22} /></span></div><iframe ref={page} title="Weekend planner" src="?app" /></div>
    <button className={'view' + (phone || hello ? ' open' : '')} onClick={flip} aria-label={phone ? 'See it on a computer' : 'See it on a phone'}><Icon n={phone ? 'laptop' : 'phone'} s={20} /><span>{phone ? 'Computer view' : 'Phone view'}</span></button>
  </div>
}
