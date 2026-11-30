import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { services } from '../data'
import Icon from '../components/Icon'

function ServiceCard({ s, i }) {
  const ref = useRef()

  useGSAP(() => {
    const el = ref.current
    if (!matchMedia('(pointer: fine)').matches) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      rx((0.5 - py) * 14)
      ry((px - 0.5) * 16)
      el.style.setProperty('--mx', `${px * 100}%`)
      el.style.setProperty('--my', `${py * 100}%`)
    }
    const leave = () => { rx(0); ry(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, { scope: ref })

  return (
    <div className="card-3d-wrap" data-svc>
      <article ref={ref} className="service-card">
        <div className="sc-glow" aria-hidden="true" />
        <div className="sc-top">
          <span className="sc-icon"><Icon name={s.icon} size={26} /></span>
          <span className="sc-num">{String(i + 1).padStart(2, '0')}</span>
        </div>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
        <ul className="sc-tags">
          {s.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <span className="sc-arrow"><Icon name="arrow" size={20} /></span>
      </article>
    </div>
  )
}

export default function Services() {
  const ref = useRef()

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-svc]', { y: 120, rotationX: -35, autoAlpha: 0 }, {
        y: 0,
        rotationX: 0,
        autoAlpha: 1,
        transformOrigin: '50% 100%',
        duration: 1.2,
        ease: 'expo.out',
        stagger: { each: 0.1, grid: 'auto', from: 'start' },
        scrollTrigger: { trigger: '.services-grid', start: 'top 80%' },
      })
    })
  }, { scope: ref })

  return (
    <section id="services" ref={ref} className="section services">
      <div className="container">
        <div className="section-head">
          <p className="kicker" data-reveal>( Our services )</p>
          <h2 className="section-title" data-split>
            Human thinking, <em>AI-native</em> systems &amp; thoughtful execution.
          </h2>
          <p className="section-lede" data-reveal>
            Six disciplines, one connected team. Everything we do is built for your brand — never pulled off a shelf.
          </p>
        </div>
        <div className="services-grid">
          {services.map((s, i) => (
            <ServiceCard key={s.title} s={s} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
