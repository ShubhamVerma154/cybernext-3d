import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { nav, offices } from '../data'
import { scrollToHash } from '../components/Nav'
import Icon from '../components/Icon'

export default function Footer() {
  const ref = useRef()

  useGSAP(() => {
    gsap.fromTo('.f-word span', { yPercent: 100, rotate: 8 }, {
      yPercent: 0,
      rotate: 0,
      stagger: 0.04,
      ease: 'expo.out',
      duration: 1.4,
      scrollTrigger: { trigger: ref.current, start: 'top 75%' },
    })
  }, { scope: ref })

  return (
    <footer ref={ref} className="footer">
      <div className="container">
        <div className="f-top">
          <div className="f-col">
            <h4>Navigate</h4>
            {nav.map((n) => (
              <a key={n.href} href={n.href} onClick={(e) => scrollToHash(e, n.href)} className="roll-link">
                <span data-text={n.label}>{n.label}</span>
              </a>
            ))}
          </div>
          {offices.map((o) => (
            <div className="f-col" key={o.city}>
              <h4>{o.city}</h4>
              {o.lines.map((l) => <p key={l}>{l}</p>)}
              {o.phone && <a href={`tel:${o.tel}`}>{o.phone}</a>}
            </div>
          ))}
          <div className="f-col">
            <h4>Follow</h4>
            <a href="https://www.instagram.com/cybernext.io/" target="_blank" rel="noreferrer" className="roll-link"><span data-text="Instagram">Instagram</span></a>
            <a href="https://www.linkedin.com/company/cybernext-pvt-ltd" target="_blank" rel="noreferrer" className="roll-link"><span data-text="LinkedIn">LinkedIn</span></a>
            <a href="mailto:hello@cybernext.io" className="roll-link"><span data-text="hello@cybernext.io">hello@cybernext.io</span></a>
          </div>
        </div>

        <div className="f-word" aria-hidden="true">
          {'CYBERNEXT'.split('').map((c, i) => <span key={i}>{c}</span>)}
        </div>

        <div className="f-bottom">
          <p>© CyberNext since 2014. All rights reserved.</p>
          <a href="#top" className="to-top" onClick={(e) => scrollToHash(e, '#top')}>
            Back to top <Icon name="arrow" size={16} className="up" />
          </a>
        </div>
      </div>
    </footer>
  )
}
