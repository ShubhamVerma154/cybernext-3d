import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { work } from '../data'
import Icon from '../components/Icon'

/** Project list with a floating preview that follows the cursor. */
export default function Work() {
  const ref = useRef()
  const preview = useRef()
  const [active, setActive] = useState(0)

  useGSAP(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const xTo = gsap.quickTo(preview.current, 'x', { duration: 0.7, ease: 'power3' })
    const yTo = gsap.quickTo(preview.current, 'y', { duration: 0.7, ease: 'power3' })
    const rTo = gsap.quickTo(preview.current, 'rotation', { duration: 0.9, ease: 'power3' })
    let lastX = 0
    const list = ref.current.querySelector('.work-list')
    const move = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
      rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6))
      lastX = e.clientX
    }
    const enter = () => gsap.to(preview.current, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out' })
    const leave = () => gsap.to(preview.current, { scale: 0.6, autoAlpha: 0, duration: 0.4, ease: 'power3.in' })
    list.addEventListener('pointermove', move)
    list.addEventListener('pointerenter', enter)
    list.addEventListener('pointerleave', leave)
    return () => {
      list.removeEventListener('pointermove', move)
      list.removeEventListener('pointerenter', enter)
      list.removeEventListener('pointerleave', leave)
    }
  }, { scope: ref })

  useGSAP(() => {
    gsap.fromTo('.work-row', { yPercent: 60, autoAlpha: 0 }, {
      yPercent: 0,
      autoAlpha: 1,
      stagger: 0.08,
      duration: 1,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.work-list', start: 'top 80%' },
    })
  }, { scope: ref })

  return (
    <section id="work" ref={ref} className="section work">
      <div className="container">
        <div className="section-head row">
          <div>
            <p className="kicker" data-reveal>( Selected work )</p>
            <h2 className="section-title" data-split>
              Ideas turned into <em>real</em> growth stories.
            </h2>
          </div>
          <a className="link-arrow" href="https://cybernext.io/work/" target="_blank" rel="noreferrer" data-reveal>
            View full portfolio <Icon name="arrow" size={18} />
          </a>
        </div>

        <ul className="work-list">
          {work.map((w, i) => (
            <li key={w.name}>
              <a
                className="work-row"
                href="https://cybernext.io/work/"
                target="_blank"
                rel="noreferrer"
                data-cursor="View"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                style={{ '--hue': w.hue }}
              >
                <span className="wr-idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="wr-name">{w.name}</span>
                <span className="wr-tags">{w.tags}</span>
                <span className="wr-arrow"><Icon name="arrow" size={22} /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div ref={preview} className="work-preview" aria-hidden="true">
        <div className="wp-strip" style={{ transform: `translateY(${-active * 100}%)` }}>
          {work.map((w) => (
            <div key={w.name} className="wp-card" style={{ '--hue': w.hue }}>
              <div className="wp-blob" />
              <div className="wp-blob b2" />
              <span className="wp-tag">{w.tags}</span>
              <span className="wp-name">{w.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
