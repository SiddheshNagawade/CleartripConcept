import { useEffect, useRef, useState } from 'react'

/** The one thing to do next on each screen, best first. */
const NEXT = [
  '.sheet .cta', '.err .cta', '.whybox .chip', '.pop header .link', '.jump .opt', '.none .opt',
  '.s-home .strip2', '.s-home .strip2 .field', '.s-home .tabs>button:last-child[aria-selected=false]', '.s-quick .panel:not(:has(.got)) .field', '.s-quick .panelfoot button.cta', '.s-quick aside button.mini3', '.s-home .wk .field', '.s-home .wk .dark',
  '.s-quick .dock .cta', '.pile.two', '.s-list .card', '.s-list .filterrow .saybox label', '.s-list .float .saybox label',
  '.s-trip .foot .cta', '.s-trip .buy .cta', '.s-book .narrow .cta', '.s-done .narrow .cta:not(:disabled)',
]
const FIRST = 7000, AGAIN = 13000, TIMES = 3
const CAN = 'button,a,input,label,select,summary,[role=slider],.grip,.strip,.bar'

/** in view, and nothing on top of it */
const shown = (e: Element) => {
  const r = e.getBoundingClientRect(); if (!r.width || r.top < (document.documentElement.classList.contains('inphone') ? 47 : 0) || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) return false
  const x = Math.min(24, r.width / 4), y = Math.min(16, r.height / 4)
  return [[r.left + r.width / 2, r.top + r.height / 2], [r.left + x, r.top + y], [r.right - x, r.bottom - y]].every(([a, b]) => { const h = document.elementFromPoint(a, b); return !!h && e.contains(h) })
}
const next = () => {
  const typed = document.querySelector<HTMLInputElement>('.askform input')?.value.trim()
  if (typed) { const go = document.querySelector('.askform .field button'); if (go && shown(go)) return go }
  for (const s of NEXT) for (const e of document.querySelectorAll(s)) if (shown(e)) return e
  return null
}

/** Glows softly around the next step, but only when somebody has stopped, or has tapped something that does nothing. */
export function Guide() {
  const [box, setBox] = useState<{ k: number; s: React.CSSProperties } | null>(null), on = useRef(false)
  useEffect(() => {
    let t = 0, off = 0, n = 0, k = 0, x = -1, y = -1
    const hide = () => { clearTimeout(off); on.current = false; setBox(null) }
    const glow = () => {
      const e = document.hidden ? null : next()
      // all booked, so point at the phone view
      const view = !e && document.querySelector('.s-done') ? window.parent.document.querySelector('.view:not(.open)') : null
      if (view) { view.classList.add('lit'); setTimeout(() => view.classList.remove('lit'), 3400) }
      if (e) {
        const r = e.getBoundingClientRect(), c = getComputedStyle(e), pad = parseFloat(c.borderTopLeftRadius) > 40 ? 0 : 2
        on.current = true; n++
        setBox({ k: ++k, s: { left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: r.height + pad * 2, borderRadius: `calc(${c.borderTopLeftRadius} + ${pad}px)` } })
        clearTimeout(off); off = window.setTimeout(hide, 3400)
      }
      clearTimeout(t); if (n < TIMES) t = window.setTimeout(glow, AGAIN)
    }
    const wake = () => { n = 0; clearTimeout(t); t = window.setTimeout(glow, FIRST) }
    const move = (e: PointerEvent) => { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) < 3) return; x = e.clientX; y = e.clientY; wake() }
    const act = () => { if (on.current) hide(); wake() }
    const click = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest('.app') && !e.target.closest(CAN) && !getSelection()?.toString()) { clearTimeout(t); t = window.setTimeout(glow, 120) } }
    const o = { capture: true, passive: true } as const
    const L: [string, (e: never) => void][] = [['pointermove', move], ['pointerdown', act], ['keydown', act], ['wheel', act], ['scroll', act], ['resize', act], ['click', click]]
    L.forEach(([a, f]) => addEventListener(a, f as EventListener, o)); wake()
    return () => { L.forEach(([a, f]) => removeEventListener(a, f as EventListener, o)); clearTimeout(t); clearTimeout(off) }
  }, [])
  return box && <i key={box.k} className="glow" style={box.s} aria-hidden="true" />
}

/** With a mouse, rows that slide sideways can be dragged like on a phone. */
export function useDragRows(on: boolean) {
  useEffect(() => {
    if (on) document.documentElement.classList.add('inphone')
    let el: HTMLElement | null = null, x = 0, from = 0, moved = false
    const down = (e: PointerEvent) => { moved = false; el = null; if (e.pointerType !== 'mouse') return; for (let n = e.target as HTMLElement | null; n && !n.classList.contains('scroll'); n = n.parentElement) if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) { el = n; x = e.clientX; from = n.scrollLeft; break } }
    const move = (e: PointerEvent) => { if (!el) return; if (Math.abs(e.clientX - x) > 6) { moved = true; el.style.scrollSnapType = 'none' } if (moved) el.scrollLeft = from - (e.clientX - x) }
    const up = () => { if (el) el.style.scrollSnapType = ''; el = null }
    const click = (e: MouseEvent) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } }
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('click', click, true)
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('click', click, true); document.documentElement.classList.remove('inphone') }
  }, [on])
}
