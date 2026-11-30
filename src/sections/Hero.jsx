import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Magnetic from '../components/Magnetic'
import Icon from '../components/Icon'
import { scrollToHash } from '../components/Nav'
import { partners } from '../data'

const LINES = [
  [{ t: 'A' }, { t: 'boutique' }, { t: 'agency' }, { t: 'for' }],
  [{ t: 'brands' }, { t: 'that' }, { t: 'have' }],
  [{ t: 'outgrown' }, { t: 'recycled', accent: true }],
  [{ t: 'marketing.' }],
]

export default function Hero({ ready }) {
  const ref = useRef()

  useGSAP(() => {
    if (!ready) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.hero .word', { yPercent: 120, rotate: 6, duration: 1.4, stagger: 0.06 })
        .from('.hero .strike', { scaleX: 0, duration: 0.9, ease: 'power3.inOut' }, '-=0.6')
        .from('.hero .eyebrow, .hero-sub, .hero-ctas > *, .hero-meta > *', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.07 }, '-=1')

      // parallax out on scroll
      gsap.to('.hero-content', {
        yPercent: -25,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    })
  }, { dependencies: [ready], scope: ref })

  return (
    <section id="top" ref={ref} className="hero">
      <div className="container hero-content">
        <p className="eyebrow">
          <span className="pulse" /> Boutique digital agency · Since 2014
        </p>
        <h1 className="hero-title">
          {LINES.map((line, i) => (
            <span className="h-line" key={i}>
              {line.map((w, j) => (
                <span className="word-mask" key={j}>
                  <span className={`word ${w.accent ? 'accent' : ''}`}>
                    {w.t}
                    {w.accent && <span className="strike" aria-hidden="true" />}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <div className="hero-bottom">
          <p className="hero-sub">
            Human thinking, AI-native systems and thoughtful execution — for brands that want sharper strategy and marketing that doesn’t look templated.
          </p>
          <div className="hero-ctas">
            <Magnetic>
              <a href="#contact" className="btn btn-primary" onClick={(e) => scrollToHash(e, '#contact')}>
                <span>Let’s talk about your project</span>
                <Icon name="arrow" size={18} />
              </a>
            </Magnetic>
            <Magnetic strength={0.25}>
              <a href="#work" className="btn btn-ghost" onClick={(e) => scrollToHash(e, '#work')}>
                <span>See our work</span>
              </a>
            </Magnetic>
          </div>
        </div>
        <div className="hero-meta">
          <div className="scroll-hint">
            <span className="scroll-line" />
            Scroll to explore
          </div>
          <p className="hint-3d">Hover &amp; click the orb ✦</p>
        </div>
      </div>
      <div className="partner-strip" aria-label="Partners">
        <div className="partner-track">
          {[...partners, ...partners].map((p, i) => (
            <span key={i}>✦ {p}</span>
          ))}
        </div>
      </div>
    </section>
  )
}
