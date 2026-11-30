import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Magnetic from '../components/Magnetic'
import Icon from '../components/Icon'

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', auto: 'name' },
  { name: 'business', label: 'Business name', type: 'text', auto: 'organization' },
  { name: 'email', label: 'Email', type: 'email', auto: 'email' },
  { name: 'phone', label: 'Phone number', type: 'tel', auto: 'tel' },
]

export default function Contact() {
  const ref = useRef()
  const [sent, setSent] = useState(false)

  useGSAP(() => {
    gsap.fromTo('.contact-big .cb-line', { yPercent: 100 }, {
      yPercent: 0,
      duration: 1.3,
      ease: 'expo.out',
      stagger: 0.1,
      scrollTrigger: { trigger: '.contact-big', start: 'top 80%' },
    })
  }, { scope: ref })

  const submit = (e) => {
    e.preventDefault()
    // TODO: replace with a real endpoint (e.g. the existing WordPress CF7 form or an email API).
    // Until then, open the visitor's email app with the message pre-filled.
    const d = Object.fromEntries(new FormData(e.currentTarget))
    const body = `Name: ${d.name}\nBusiness: ${d.business}\nEmail: ${d.email}\nPhone: ${d.phone || '-'}\n\n${d.message}`
    window.location.href = `mailto:hello@cybernext.io?subject=${encodeURIComponent(`New project enquiry — ${d.business || d.name}`)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section id="contact" ref={ref} className="section contact">
      <div className="container contact-grid">
        <div>
          <p className="kicker" data-reveal>( Free consultation )</p>
          <h2 className="contact-big">
            <span className="cb-mask"><span className="cb-line">You bring the</span></span>
            <span className="cb-mask"><span className="cb-line"><em>ambition.</em></span></span>
            <span className="cb-mask"><span className="cb-line">We bring the</span></span>
            <span className="cb-mask"><span className="cb-line">structure.</span></span>
          </h2>
          <p className="section-lede" data-reveal>
            A free consultation never hurt anybody. Tell us where you are and where you want to be — we usually reply within 24–48 hours.
          </p>
          <a className="mail-link" href="mailto:hello@cybernext.io" data-reveal>
            hello@cybernext.io <Icon name="arrow" size={20} />
          </a>
        </div>

        <form className="contact-form" onSubmit={submit} data-reveal>
          {sent ? (
            <div className="form-done">
              <span className="fd-icon">✦</span>
              <h3>Almost there.</h3>
              <p>We’ve opened your email app with your message ready — just hit send. Nothing opened? Write to hello@cybernext.io.</p>
              <button type="button" className="btn btn-ghost" onClick={() => setSent(false)}><span>Back to the form</span></button>
            </div>
          ) : (
            <>
              <div className="form-row">
                {FIELDS.map((f) => (
                  <label className="field" key={f.name}>
                    <input name={f.name} type={f.type} placeholder=" " autoComplete={f.auto} required={f.name !== 'phone'} />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
              <label className="field">
                <textarea name="message" rows={4} placeholder=" " required />
                <span>Tell us about your project</span>
              </label>
              <Magnetic strength={0.2}>
                <button type="submit" className="btn btn-primary btn-lg">
                  <span>Make the move</span>
                  <Icon name="arrow" size={18} />
                </button>
              </Magnetic>
            </>
          )}
        </form>
      </div>
    </section>
  )
}
