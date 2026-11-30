import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { nav } from '../data'
import Icon from './Icon'
import Magnetic from './Magnetic'

export function scrollToHash(e, href) {
  if (!href?.startsWith('#')) return
  e.preventDefault()
  const target = href === '#top' ? 0 : href
  if (window.__lenis) window.__lenis.scrollTo(target, { offset: 0, duration: 1.6 })
  else if (href === '#top') window.scrollTo({ top: 0, behavior: 'smooth' })
  else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Nav({ theme, onToggleTheme, ready }) {
  const ref = useRef()
  const [open, setOpen] = useState(false)
  const hideTween = useRef()
  const openRef = useRef(false)

  useGSAP(() => {
    if (!ready) return
    gsap.fromTo(ref.current.querySelectorAll('.nav-anim'), { y: -40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 1, ease: 'expo.out', delay: 0.4 })
    // hide on scroll down, reveal on scroll up
    const show = gsap.to(ref.current, { yPercent: -120, paused: true, duration: 0.4, ease: 'power3.inOut' })
    hideTween.current = show
    ScrollTrigger.create({
      start: 120,
      end: 'max',
      onUpdate: (self) => (self.direction === 1 && !openRef.current ? show.play() : show.reverse()),
      onLeaveBack: () => show.reverse(),
    })
    ScrollTrigger.create({ start: 40, end: 'max', toggleClass: { targets: ref.current, className: 'is-scrolled' } })
  }, { dependencies: [ready], scope: ref })

  // lock page scroll behind the open mobile menu
  useEffect(() => {
    openRef.current = open
    if (open) {
      hideTween.current?.reverse() // keep the header (and close button) visible
      window.__lenis?.stop()
    }
    else if (ready) window.__lenis?.start()
  }, [open, ready])

  const go = (e, href) => {
    setOpen(false)
    window.__lenis?.start()
    scrollToHash(e, href)
  }

  return (
    <>
    <header ref={ref} className={`nav ${open ? 'is-open' : ''}`}>
      <div className="nav-inner">
        <a href="#top" className="logo nav-anim" onClick={(e) => go(e, '#top')} aria-label="CyberNext home">
          <span className="logo-mark" aria-hidden="true" />
          <b className="logo-text">Cyber<span>Next</span></b>
        </a>

        <nav className="nav-links nav-anim" aria-label="Primary">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)} className="roll-link">
              <span data-text={n.label}>{n.label}</span>
            </a>
          ))}
        </nav>

        <div className="nav-actions nav-anim">
          <button className="theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <span className={`tt-icon ${theme === 'dark' ? 'is-on' : ''}`}><Icon name="moon" size={18} /></span>
            <span className={`tt-icon ${theme === 'light' ? 'is-on' : ''}`}><Icon name="sun" size={18} /></span>
          </button>
          <Magnetic className="hide-sm">
            <a href="#contact" className="btn btn-primary btn-sm" onClick={(e) => go(e, '#contact')}>
              <span>Let’s talk</span>
            </a>
          </Magnetic>
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>

    {/* Rendered outside <header>: GSAP transforms the header, which would
        otherwise become the containing block for this fixed overlay. */}
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        {nav.concat({ label: 'Contact', href: '#contact' }).map((n, i) => (
          <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)} style={{ '--i': i }} tabIndex={open ? 0 : -1}>
            {n.label}
          </a>
        ))}
    </div>
    </>
  )
}
