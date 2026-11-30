import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

export default function Preloader({ onDone }) {
  const root = useRef()
  const num = useRef()

  useGSAP(() => {
    const counter = { v: 0 }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const tl = gsap.timeline({ onComplete: () => root.current && (root.current.style.display = 'none') })
    tl.to(counter, {
      v: 100,
      duration: reduced ? 0.2 : 1.8,
      ease: 'power2.inOut',
      onUpdate: () => (num.current.textContent = String(Math.round(counter.v)).padStart(3, '0')),
    })
      .to('.pre-word span', { yPercent: -110, stagger: 0.04, duration: 0.6, ease: 'power3.in' }, '-=0.3')
      .to('.pre-count', { yPercent: -110, duration: 0.6, ease: 'power3.in' }, '<')
      .add(() => onDone?.(), '-=0.1')
      .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.2')
  }, { scope: root })

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <div className="pre-word">
        {'CyberNext'.split('').map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      <div className="pre-count-wrap">
        <span className="pre-count" ref={num}>000</span>
      </div>
    </div>
  )
}
