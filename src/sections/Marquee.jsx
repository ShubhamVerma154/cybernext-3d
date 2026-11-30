import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

const ROW_A = ['SEO', 'AI Search', 'Paid Media', 'Branding', 'Web Design', 'Shopify']
const ROW_B = ['Strategy', 'Social', 'Development', 'Content', 'Growth', 'Support']

function Row({ items, reverse }) {
  return (
    <div className={`mq-row ${reverse ? 'mq-reverse' : ''}`}>
      <div className="mq-track">
        {[0, 1].map((k) => (
          <div className="mq-group" key={k} aria-hidden={k === 1}>
            {items.map((t, i) => (
              <span key={i} className={i % 2 ? 'mq-outline' : ''}>
                {t}
                <i className="mq-star">✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Infinite marquee whose speed + direction reacts to scroll velocity. */
export default function Marquee() {
  const ref = useRef()

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tweens = gsap.utils.toArray('.mq-row', ref.current).map((row) => {
      const rev = row.classList.contains('mq-reverse')
      return gsap.fromTo(row.querySelector('.mq-track'), { xPercent: rev ? -50 : 0 }, { xPercent: rev ? 0 : -50, ease: 'none', duration: 28, repeat: -1 })
    })
    ScrollTrigger.create({
      trigger: ref.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 250)
        tweens.forEach((t) => gsap.to(t, { timeScale: (self.direction || 1) * (1 + Math.abs(v)), duration: 0.3, overwrite: true }))
        gsap.to(ref.current.querySelectorAll('.mq-track'), { skewX: -v * 1.5, duration: 0.4, overwrite: 'auto' })
      },
    })
    gsap.fromTo(ref.current, { rotate: -4 }, { rotate: 2, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } })
  }, { scope: ref })

  return (
    <section className="marquee" ref={ref} aria-label="What we do">
      <Row items={ROW_A} />
      <Row items={ROW_B} reverse />
    </section>
  )
}
