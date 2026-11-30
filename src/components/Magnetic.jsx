import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/** Wraps a child so it is pulled toward the cursor on hover. */
export default function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef()

  useGSAP(() => {
    const el = ref.current
    if (!matchMedia('(pointer: fine)').matches) return
    const inner = el.firstElementChild
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })
    const ixTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3' })
    const iyTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      xTo(dx * strength)
      yTo(dy * strength)
      ixTo(dx * strength * 0.4)
      iyTo(dy * strength * 0.4)
    }
    const leave = () => {
      gsap.to([el, inner], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' })
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, { scope: ref })

  return (
    <div ref={ref} className={`magnetic ${className}`}>
      {children}
    </div>
  )
}
