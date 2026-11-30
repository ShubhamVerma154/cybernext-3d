import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { faq } from '../data'
import Icon from '../components/Icon'

function Item({ item, open, onToggle, id }) {
  const body = useRef()

  useGSAP(() => {
    gsap.to(body.current, {
      height: open ? 'auto' : 0,
      duration: 0.6,
      ease: 'power3.inOut',
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, { dependencies: [open] })

  return (
    <div className={`faq-item ${open ? 'is-open' : ''}`}>
      <button className="faq-q" onClick={onToggle} aria-expanded={open} aria-controls={id}>
        <span>{item.q}</span>
        <span className="faq-icon"><Icon name="plus" size={20} /></span>
      </button>
      <div className="faq-a" id={id} ref={body} style={{ height: 0 }} role="region">
        <p>{item.a}</p>
      </div>
    </div>
  )
}

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section faq">
      <div className="container faq-grid">
        <div>
          <p className="kicker" data-reveal>( FAQ )</p>
          <h2 className="section-title" data-split>
            Before <em>you</em> ask.
          </h2>
        </div>
        <div className="faq-list" data-reveal>
          {faq.map((f, i) => (
            <Item key={f.q} id={`faq-${i}`} item={f} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
