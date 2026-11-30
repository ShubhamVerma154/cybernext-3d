import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { testimonials } from '../data'

export default function Testimonials() {
  const ref = useRef()

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      // cards fan in from a stacked deck as you scroll
      gsap.fromTo('.t-card', {
        y: 200,
        rotation: (i) => [-14, 0, 14][i % 3],
        xPercent: (i) => [60, 0, -60][i % 3],
      }, {
        y: 0,
        rotation: 0,
        xPercent: 0,
        ease: 'power2.out',
        stagger: 0.05,
        scrollTrigger: { trigger: '.t-grid', start: 'top 95%', end: 'top 40%', scrub: 1 },
      })
    })
    mm.add('(pointer: fine)', () => {
      gsap.utils.toArray('.t-card').forEach((card) => {
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5 })
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5 })
        const move = (e) => {
          const r = card.getBoundingClientRect()
          rx(((e.clientY - r.top) / r.height - 0.5) * -12)
          ry(((e.clientX - r.left) / r.width - 0.5) * 12)
        }
        const leave = () => { rx(0); ry(0) }
        card.addEventListener('pointermove', move)
        card.addEventListener('pointerleave', leave)
      })
    })
  }, { scope: ref })

  return (
    <section id="testimonials" ref={ref} className="section testimonials">
      <div className="container">
        <div className="section-head center">
          <p className="kicker" data-reveal>( Client words )</p>
          <h2 className="section-title" data-split>
            The work spoke. <em>So did</em> the clients.
          </h2>
        </div>
        <div className="t-grid">
          {testimonials.map((t) => (
            <figure className="t-card" key={t.name}>
              <div className="t-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote>“{t.quote}”</blockquote>
              <figcaption>
                <span className="t-avatar">{t.name[0]}</span>
                <span>
                  <b>{t.name}</b>
                  <small>{t.role}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
