import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/** Dot + lagging ring cursor. Only on devices with a precise pointer. */
export default function Cursor() {
  const dot = useRef()
  const ring = useRef()
  const label = useRef()

  useGSAP(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3' })

    let last = { x: -100, y: -100 }
    const update = (target) => {
      const t = target?.closest?.('a, button, [data-cursor], input, textarea, summary')
      const text = t?.dataset?.cursor || ''
      ring.current.classList.toggle('is-hover', !!t)
      ring.current.classList.toggle('is-label', !!text)
      label.current.textContent = text
    }
    const move = (e) => {
      last = { x: e.clientX, y: e.clientY }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
      update(e.target)
    }
    // content moves under a still cursor while scrolling → re-check hover state
    const onScroll = () => update(document.elementFromPoint(last.x, last.y))
    window.addEventListener('scroll', onScroll, { passive: true })
    const down = () => ring.current.classList.add('is-down')
    const up = () => ring.current.classList.remove('is-down')
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  })

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
