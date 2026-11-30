import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { why } from '../data'

export default function Why() {
  const ref = useRef()

  useGSAP(() => {
    gsap.utils.toArray('.why-item', ref.current).forEach((item) => {
      gsap.fromTo(item.querySelector('.why-line'), { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: item, start: 'top 90%', end: 'top 55%', scrub: true },
      })
      gsap.fromTo(item.querySelectorAll('.why-i, h3, p'), { x: 60, autoAlpha: 0 }, {
        x: 0, autoAlpha: 1, stagger: 0.08, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: item, start: 'top 82%' },
      })
    })
  }, { scope: ref })

  return (
    <section id="why" ref={ref} className="section why">
      <div className="container why-grid">
        <div className="why-sticky">
          <p className="kicker" data-reveal>( Why choose us )</p>
          <h2 className="section-title" data-split>
            Small enough to care. <em>Sharp</em> enough to deliver.
          </h2>
          <p className="section-lede" data-reveal>
            A boutique team that thinks like a partner — strategy, design, development, content, SEO and ads, all in one room.
          </p>
        </div>
        <ol className="why-list">
          {why.map((w, i) => (
            <li className="why-item" key={w.title}>
              <span className="why-line" />
              <span className="why-i">0{i + 1}</span>
              <div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
