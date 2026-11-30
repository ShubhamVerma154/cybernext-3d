import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { sceneState } from './sceneState'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import Preloader from './components/Preloader'
import Hero from './sections/Hero'
import Marquee from './sections/Marquee'
import Services from './sections/Services'
import Process from './sections/Process'
import Stats from './sections/Stats'
import Work from './sections/Work'
import Why from './sections/Why'
import Testimonials from './sections/Testimonials'
import Faq from './sections/Faq'
import Contact from './sections/Contact'
import Footer from './sections/Footer'

const Scene = lazy(() => import('./three/Scene'))

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

export default function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [ready, setReady] = useState(false)

  // ---- theme ---------------------------------------------------------------
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    sceneState.theme = theme
    try { localStorage.setItem('cn-theme', theme) } catch { /* private mode */ }
  }, [theme])

  const toggleTheme = useCallback((e) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      setTheme(next)
    }
    if (!document.startViewTransition || sceneState.reducedMotion) return apply()
    // circular reveal that grows from the toggle button
    const x = e?.clientX ?? window.innerWidth - 60
    const y = e?.clientY ?? 40
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
  }, [theme])

  // ---- smooth scroll (Lenis driven by GSAP's ticker) ------------------------
  useEffect(() => {
    if (sceneState.reducedMotion) return
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis.stop() // locked until the preloader is done
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      window.__lenis = undefined
    }
  }, [])

  useEffect(() => {
    if (ready) window.__lenis?.start()
  }, [ready])

  // ---- pointer → 3D scene ---------------------------------------------------
  useEffect(() => {
    const move = (e) => {
      sceneState.mouse.x = (e.clientX / innerWidth) * 2 - 1
      sceneState.mouse.y = -((e.clientY / innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  // ---- global scroll reveals -------------------------------------------------
  useGSAP(() => {
    if (!ready) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Section headings: split into lines/words that rise in
      gsap.utils.toArray('[data-split]').forEach((el) => {
        const split = SplitText.create(el, { type: 'words,lines', mask: 'lines', linesClass: 'split-line' })
        gsap.fromTo(split.words, { yPercent: 115, rotate: 4 }, {
          yPercent: 0,
          rotate: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
      // Generic fade/rise blocks
      gsap.set('[data-reveal]', { autoAlpha: 0 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      })
      // Scroll progress bar
      gsap.to('.progress-bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
    })
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, { dependencies: [ready] })

  const onIntroDone = useCallback(() => {
    gsap.to(sceneState, { intro: 1, duration: 2.2, ease: 'expo.out' })
    setReady(true)
  }, [])

  return (
    <>
      <Preloader onDone={onIntroDone} />
      <div className="progress-bar" aria-hidden="true" />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Nav theme={theme} onToggleTheme={toggleTheme} ready={ready} />
      <main id="main">
        <Hero ready={ready} />
        <Marquee />
        <Services />
        <Process />
        <Stats />
        <Work />
        <Why />
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
