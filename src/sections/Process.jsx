import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { process } from '../data'

/** Pinned horizontal-scroll process on desktop, stacked cards on mobile. */
export default function Process() {
  const ref = useRef()
  const track = useRef()

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => track.current.scrollWidth - window.innerWidth
      const tween = gsap.to(track.current, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set('.proc-progress span', { scaleX: self.progress }),
        },
      })
      // each panel's content animates as it slides into view
      gsap.utils.toArray('.proc-panel').forEach((panel) => {
        gsap.fromTo(panel.querySelectorAll('.proc-n, h3, p'), { y: 80, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 85%', end: 'left 40%', scrub: true },
        })
      })
    })
  }, { scope: ref })

  return (
    <section id="process" ref={ref} className="process">
      <div className="proc-head container">
        <p className="kicker">( How we work )</p>
        <div className="proc-progress"><span /></div>
      </div>
      <div className="proc-track" ref={track}>
        <div className="proc-intro">
          <h2 className="section-title" data-split>
            Four steps. <em>No</em> fixed playbook.
          </h2>
          <p className="section-lede">Running ads is easy. Running work that makes business sense is the harder part — here’s how we do it.</p>
        </div>
        {process.map((p) => (
          <article className="proc-panel" key={p.n}>
            <span className="proc-n">{p.n}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
