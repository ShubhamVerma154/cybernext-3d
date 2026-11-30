import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { stats } from '../data'

export default function Stats() {
  const ref = useRef()

  useGSAP(() => {
    gsap.utils.toArray('.stat-num b', ref.current).forEach((el) => {
      const end = Number(el.dataset.value)
      const obj = { v: 0 }
      gsap.to(obj, {
        v: end,
        duration: 2.2,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = Math.round(obj.v)),
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      })
    })
    gsap.fromTo('.stat', { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.1,
      scrollTrigger: { trigger: ref.current, start: 'top 75%' },
    })
  }, { scope: ref })

  return (
    <section id="stats" ref={ref} className="section stats">
      <div className="container">
        <div className="section-head row">
          <h2 className="section-title" data-split>
            Good work <em>adds up</em> over time.
          </h2>
          <p className="section-lede" data-reveal>
            No inflated promises. No unnecessary noise. Just years of thoughtful work, strong partnerships and consistent execution.
          </p>
        </div>
        <div className="stats-grid">
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <span className="stat-label">{s.label}</span>
              <span className="stat-num">
                <b data-value={s.value}>{s.value}</b>
                <i>{s.suffix}</i>
              </span>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
