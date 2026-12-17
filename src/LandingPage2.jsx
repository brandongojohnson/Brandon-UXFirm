import React, { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { ref as dbRef, remove } from 'firebase/database'
import { auth, db } from './firebase'
import AuthModal from './AuthModal'
import ProjectEditor from './ProjectEditor'
import { useAllStudies, FeaturedWork } from './FeaturedWork'
import './landing2.css'
import SiteNav from './SiteNav'
import headshotImg from './headshot.jpg'

function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target) }
      }),
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible')
      else obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

// Set to true to bring back the Capabilities section and its nav menu
const SHOW_CAPABILITIES = false
// Set to true to bring back the video section
const SHOW_VIDEO = false

/* ─── Navbar ─── */
// Built on render because CAPABILITIES and PROCESS_STEPS are declared further down
function navItems() {
  return [
    SHOW_CAPABILITIES && { label: 'Capabilities', id: 'n-capabilities', blurb: 'Research, end to end.',
      all: 'All capabilities', entries: CAPABILITIES },
    { label: 'Work', id: 'selected-work' },
    { label: 'Process', id: 'n-process' },
    { label: 'FAQ', id: 'n-faq' },
  ].filter(Boolean)
}

/* ─── Hero ─── */
const HERO_PERIOD = 'Portfolio — 2023 / 2025'

function Hero() {
  return (
    <section className="n-hero">
      <div className="n-hero__inner">
        <div className="n-hero__meta n-hero__in">
          <p className="n-hero__status">
            <span className="n-hero__dot" aria-hidden="true" />
            UX research &amp; strategy — Chicago
          </p>
          <p className="n-hero__mono">{HERO_PERIOD}</p>
        </div>
        <h1 className="n-hero__name n-hero__in">Brandon Johnson</h1>
        <div className="n-hero__foot">
          <p className="n-hero__lead n-hero__in">
            I’m a UX researcher and strategist. I study the gap between what
            people say and what they mean, then turn it into decisions teams can act on.
          </p>
          <div className="n-hero__actions n-hero__in">
            <button type="button" className="n-hero__btn n-hero__btn--solid" onClick={() => scrollToId('n-contact')}>
              Start Engagement
              <span className="material-symbols-outlined" aria-hidden="true">north_east</span>
            </button>
            <button type="button" className="n-hero__btn" onClick={() => scrollToId('selected-work')}>
              View Archive
              <span className="material-symbols-outlined" aria-hidden="true">north_east</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── About ─── */
function About() {
  return (
    <section className="n-about" id="n-about">
      <div className="n-inner n-about__inner">
        <div className="n-about__header" data-reveal="up">
          <img src={headshotImg} alt="Founder" className="n-about__photo" />
          <p className="n-eyebrow">About the firm</p>
          <h2 className="n-section-title">Research-Led, Founder-Run</h2>
        </div>
        <div className="n-about__body" data-reveal="up" data-delay="80">
          <p>
            Brandon Johnson is an independent research practice founded by former in-house researchers
            who grew tired of insight arriving too late to matter. We work directly with product
            and leadership teams — no account managers, no junior hand-offs — turning ambiguity
            into evidence you can act on.
          </p>
          <p>
            Every engagement is led end-to-end by a senior researcher, drawing on a decade of
            experience across consumer, fintech and B2B platforms.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ─── Logo Strip ─── */
const CLIENTS = ['Acme', 'BuildStack', 'Nexus', 'Orbit Labs', 'Quantify', 'Stellar']

function LogoStrip() {
  return (
    <div className="n-logos">
      <div className="n-inner n-logos__inner">
        <p className="n-logos__label">Trusted by product teams at</p>
        <div className="n-logos__row">
          {CLIENTS.map((c) => <span key={c} className="n-logos__item">{c}</span>)}
        </div>
      </div>
    </div>
  )
}

/* ─── Capabilities ─── */
const CAPABILITIES = [
  { icon: 'explore', title: 'Generative Research', desc: 'Uncover unmet needs and map opportunity spaces before you build.' },
  { icon: 'insights', title: 'Market & Competitive Analysis', desc: 'Benchmark your position and surface whitespace competitors missed.' },
  { icon: 'hub', title: 'Research Operations', desc: 'Stand up the panels, tools and processes that make research repeatable.' },
  { icon: 'touch_app', title: 'Usability Testing', desc: 'Validate flows and interfaces with real users before you ship.' },
  { icon: 'lightbulb', title: 'Concept & Prototype Testing', desc: 'Pressure-test ideas early — before costly development begins.' },
  { icon: 'calendar_month', title: 'Diary & Longitudinal Studies', desc: 'Track behaviour change over time in real-world contexts.' },
]

function Capabilities() {
  return (
    <section className="n-cap" id="n-capabilities">
      <div className="n-inner">
        <div className="n-cap__header" data-reveal="up">
          <p className="n-eyebrow">Capabilities</p>
          <h2 className="n-section-title">Research, End to End</h2>
        </div>
        <div className="n-cap__grid" data-reveal="up" data-delay="80">
          {CAPABILITIES.map((c) => (
            <div key={c.title} className="n-cap-card">
              <span className="material-symbols-outlined n-cap-card__icon">{c.icon}</span>
              <h3 className="n-cap-card__title">{c.title}</h3>
              <p className="n-cap-card__desc">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Process ─── */
const PROCESS_STEPS = [
  { num: '01', icon: 'search',          title: 'Discovery',       desc: 'Align on goals, audiences and the questions that matter most.' },
  { num: '02', icon: 'design_services', title: 'Design',          desc: 'Design the study — methods, screeners, scripts and stimuli.' },
  { num: '03', icon: 'groups',          title: 'Fieldwork',       desc: 'Run sessions with real users, in person or remote.' },
  { num: '04', icon: 'analytics',       title: 'Analysis',        desc: 'Synthesize findings into clear patterns and themes.' },
  { num: '05', icon: 'flag',            title: 'Recommendations', desc: 'Deliver a prioritized roadmap your team can act on.' },
]

function Process() {
  return (
    <section className="n-process" id="n-process">
      <div className="n-inner">
        <div className="n-process__header" data-reveal="up">
          <p className="n-eyebrow">Process</p>
          <h2 className="n-section-title">A Structured Path to Clarity</h2>
        </div>
        <div className="n-process__grid" data-reveal="up" data-delay="80">
          {PROCESS_STEPS.map((s) => (
            <div key={s.num} className="n-step">
              <div className="n-step__head">
                <span className="material-symbols-outlined n-step__icon">{s.icon}</span>
                <span className="n-step__num">{s.num}</span>
              </div>
              <h3 className="n-step__title">{s.title}</h3>
              <p className="n-step__desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Testimonials (Social Proof) ─── */
const TESTIMONIALS = [
  {
    text: 'Working with Brandon Johnson fundamentally changed how we approach product decisions. The quality of insight they delivered in six weeks would have taken our internal team a full year.',
    name: 'Sarah Chen',
    role: 'VP of Product — Acme Corp',
    initials: 'SC',
  },
  {
    text: 'The research synthesis was unlike anything we had seen. It directly informed our Series B product strategy and gave us the evidence we needed to move forward with confidence.',
    name: 'James Harwood',
    role: 'CPO — BuildStack',
    initials: 'JH',
  },
]

function Testimonials() {
  const [active, setActive] = useState(0)
  const t = TESTIMONIALS[active]
  return (
    <section className="n-testi" id="n-proof">
      <div className="n-inner">
        <div className="n-testi__header" data-reveal="up">
          <p className="n-eyebrow">Social proof</p>
          <h2 className="n-section-title">Trusted by Teams Who Value Evidence</h2>
          <div className="n-rating">
            <span className="n-rating__stars">★★★★★</span>
            <span className="n-rating__score">4.9 / 5</span>
            <span className="n-rating__count">— 18 engagements</span>
          </div>
        </div>
        <div className="n-testi__body" data-reveal="fade" data-delay="80">
          <div className="n-testi__nav">
            {TESTIMONIALS.map((_, i) => (
              <button key={i}
                className={`n-testi__dot${active === i ? ' active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Testimonial ${i + 1}`} />
            ))}
            <span className="n-testi__count">
              {String(active + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}
            </span>
          </div>
          <blockquote className="n-testi__quote">"{t.text}"</blockquote>
          <div className="n-testi__attr">
            <div className="n-testi__avatar">{t.initials}</div>
            <div>
              <p className="n-testi__name">{t.name}</p>
              <p className="n-testi__role">{t.role}</p>
            </div>
          </div>
        </div>
        {/* <div className="n-metrics" data-reveal="up" data-delay="120">
          {[
            { val: '50+',  lbl: 'Engagements completed' },
            { val: '3×',   lbl: 'Faster than in-house' },
            { val: '94%',  lbl: 'Client return rate' },
          ].map(m => (
            <div key={m.lbl} className="n-metric">
              <span className="n-metric__val">{m.val}</span>
              <span className="n-metric__lbl">{m.lbl}</span>
            </div>
          ))}
        </div> */}
      </div>
    </section>
  )
}

/* ─── FAQ ─── */
const FAQS = [
  { q: 'How long does a project usually take?', a: 'Most of my projects take 6–12 weeks. A focused sprint can be done in 2, and longer partnerships run quarterly with weekly updates.' },
  { q: 'Do I need existing research before we work together?', a: 'Not at all. I can take it from recruiting participants through to final delivery. Past research is useful context, but you don’t need any to start.' },
  { q: 'What do I get at the end?', a: 'I hand over my synthesis reports as editable documents, so you can keep building on them. I can also run a handover workshop with your team.' },
  { q: 'Do you stick around after a project ends?', a: 'Yes. I stay available for questions for 30 days after delivery, and if you want ongoing help we can set up a retainer.' },
]

// Embedding is disabled for this video, so it links out to YouTube instead
const VIDEO = {
  url: 'https://www.youtube.com/watch?v=w-OYUx1EWHY&t=10263s',
  thumbnail: 'https://i.ytimg.com/vi/w-OYUx1EWHY/maxresdefault.jpg',
  title: 'Pay It Forward Summit 2026',
  channel: 'Scholars Equity Network',
  startsAt: '2:51:03',
}

function FeaturedVideo() {
  return (
    <section className="n-video">
      <div className="n-inner">
        <div className="n-video__header" data-reveal="up">
          <p className="n-eyebrow">Video</p>
          <h2 className="n-section-title">See Practice in Motion</h2>
        </div>
        <div data-reveal="up" data-delay="80">
          <a className="n-video__card" href={VIDEO.url} target="_blank" rel="noopener noreferrer"
            aria-label={`Watch ${VIDEO.title} on YouTube from ${VIDEO.startsAt} (opens in a new tab)`}>
            <img src={VIDEO.thumbnail} alt="" loading="lazy" />
            <span className="n-video__play" aria-hidden="true">
              <span className="material-symbols-outlined">play_arrow</span>
            </span>
          </a>
          <p className="n-video__meta">{VIDEO.title} · {VIDEO.channel} · Watch on YouTube from {VIDEO.startsAt}</p>
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  const [open, setOpen] = useState(null)
  return (
    <section className="n-faq" id="n-faq">
      <div className="n-inner n-faq__inner">
        <div className="n-faq__left" data-reveal="up">
          <p className="n-eyebrow">FAQ</p>
          <h2 className="n-section-title">Questions I Get Asked</h2>
          <p className="n-faq__hint">
            Still have a question?{' '}
            <a href="#" className="n-text-link"
              onClick={(e) => { e.preventDefault(); scrollToId('n-contact') }}>
              Ask me directly →
            </a>
          </p>
        </div>
        <div className="n-faq__list" data-reveal="up" data-delay="80">
          {FAQS.map((faq, i) => (
            <div key={i} className={`n-faq__item${open === i ? ' open' : ''}`}
              onClick={() => setOpen(open === i ? null : i)}>
              <div className="n-faq__q">
                {faq.q}
                <span className="n-faq__icon">{open === i ? '−' : '+'}</span>
              </div>
              {open === i && <p className="n-faq__a">{faq.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Final CTA ─── */
function ContactCTA() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  const handleSubmit = (e) => e.preventDefault()

  return (
    <section className="n-cta" id="n-contact">
      <div className="n-inner n-cta__inner">
        <div className="n-cta__intro" data-reveal="fade">
          <p className="n-eyebrow">Get in touch</p>
          <h2 className="n-cta__title">Ready to Understand Your Users?</h2>
          <p className="n-cta__body">
            If your team is making decisions without sufficient evidence, or you simply
            want sharper insight faster — Brandon Johnson is here to help.
          </p>
          <div className="n-cta__actions">
            <button className="n-btn n-btn--ghost n-btn--lg" onClick={() => scrollToId('n-contact')}>
              Book a 30-min call
            </button>
          </div>
        </div>
        <form className="n-cform" onSubmit={handleSubmit} data-reveal="fade" data-delay="80">
          <div className="n-cform__row">
            <div className="n-cform__field">
              <label htmlFor="n-name">Name</label>
              <input id="n-name" name="name" type="text" value={form.name} onChange={handleChange} placeholder="Jane Doe" />
            </div>
            <div className="n-cform__field">
              <label htmlFor="n-email">Email</label>
              <input id="n-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="jane@company.com" />
            </div>
          </div>
          <div className="n-cform__field">
            <label htmlFor="n-message">Message</label>
            <textarea id="n-message" name="message" rows={4} value={form.message} onChange={handleChange} placeholder="Tell us about your project..." />
          </div>
          <button type="submit" className="n-btn n-btn--primary n-btn--full">Send message</button>
        </form>
      </div>
    </section>
  )
}

/* ─── Footer ─── */
const FOOTER_COLS = [
  { head: 'Services', links: ['Research Sprint', 'Full Engagement', 'Enterprise', 'Research Ops'] },
  { head: 'Company',  links: ['About', 'Work', 'Process', 'Contact'] },
  { head: 'Legal',    links: ['Privacy Policy', 'Terms of Service'] },
]

function Footer({ user }) {
  const [showAuth, setShowAuth] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menuOpen])

  return (
    <footer className="n-footer">
      <div className="n-inner n-footer__inner">
        <div className="n-footer__brand">
          <span className="n-footer__logo">Brandon Johnson<sup className="n-sup">®</sup></span>
          <p className="n-footer__tagline">Human insight for the disrupters.</p>
          <p className="n-footer__copy">© 2025 Brandon Johnson. Chicago.</p>
        </div>
        <div className="n-footer__cols">
          {FOOTER_COLS.map((col) => (
            <div key={col.head} className="n-footer__col">
              <h5 className="n-footer__col-head">{col.head}</h5>
              {col.links.map((l) => <a key={l} href="#" className="n-footer__link">{l}</a>)}
            </div>
          ))}
        </div>
      </div>
      <div className="n-inner n-footer__bottom">
        {user ? (
          <div className="n-avatar" onClick={(e) => { e.stopPropagation(); setMenuOpen(m => !m) }}>
            {user.photoURL
              ? <img src={user.photoURL} alt="" />
              : (user.displayName || user.email || 'U')[0].toUpperCase()}
            {menuOpen && (
              <div className="n-avatar__menu">
                <span className="n-avatar__email">{user.email}</span>
                <button onClick={() => signOut(auth)}>Sign Out</button>
              </div>
            )}
          </div>
        ) : (
          <button className="n-btn n-btn--ghost n-btn--sm" onClick={() => setShowAuth(true)}>
            Sign In
          </button>
        )}
      </div>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </footer>
  )
}

/* ─── Page ─── */
export default function LandingPage2({ onNavigate, theme, onToggleTheme }) {
  const studies = useAllStudies()
  useReveal()

  const [user, setUser] = useState(null)
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  const isAdmin = !!user

  // The first case study with an image is featured in the navigation menus
  const featured = studies?.find((s) => s.imageUrl)

  const [showProjectEditor, setShowProjectEditor] = useState(false)

  return (
    <div className={`n${theme === 'light' ? ' n--light' : ''}`}>
      <SiteNav
        brand="Brandon Johnson"
        items={navItems()}
        feature={featured && {
          eyebrow: 'Selected work',
          title: featured.title,
          image: featured.imageUrl,
          onSelect: () => onNavigate?.('project', featured.id),
        }}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onSelect={scrollToId}
        onContact="n-contact"
      />
      <main>
        <Hero />
        {SHOW_CAPABILITIES && <Capabilities />}
        <FeaturedWork hideTitle revealOnLoad studies={studies} onNavigate={onNavigate} isAdmin={isAdmin} onAddProject={() => setShowProjectEditor(true)} onDeleteProject={id => remove(dbRef(db, 'UXP/' + id))} />
        <Process />
        {SHOW_VIDEO && <FeaturedVideo />}
        <FAQ />
        <ContactCTA />
      </main>
      <Footer user={user} />
      {showProjectEditor && <ProjectEditor studies={studies} onClose={() => setShowProjectEditor(false)} />}
    </div>
  )
}
