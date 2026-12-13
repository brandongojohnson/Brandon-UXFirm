import { useEffect, useRef, useState } from 'react'
import './SiteNav.css'

const CLOSE_DELAY = 160
const DESKTOP = '(min-width: 861px)'

function Icon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
}

/**
 * items:   [{ label, id, blurb?, all?, entries?: [{ icon, title, desc }] }]
 *          An item with entries opens a menu panel; without, it scrolls to its section.
 * feature: optional { eyebrow, title, image, onSelect } shown inside the panels
 */
export default function SiteNav({ brand, items, feature, theme, onToggleTheme, onSelect, onContact }) {
  const [atTop, setAtTop] = useState(true)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(null) // label of the open desktop menu
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef(0)
  const pointer = useRef('')

  // Hide on the way down, come back on the way up
  useEffect(() => {
    let last = window.scrollY
    function onScroll() {
      const y = window.scrollY
      setAtTop(y <= 10)
      if (y <= 120) setHidden(false)
      else if (y > last + 4) { setHidden(true); setOpen(null) }
      else if (y < last - 4) setHidden(false)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP)
    function onKey(e) {
      if (e.key === 'Escape') { setOpen(null); setMobileOpen(false) }
    }
    function onBreakpoint() { setOpen(null); setMobileOpen(false) }
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onBreakpoint)
    return () => {
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onBreakpoint)
      clearTimeout(closeTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return undefined
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const keepOpen = () => clearTimeout(closeTimer.current)
  const closeSoon = () => {
    keepOpen()
    closeTimer.current = setTimeout(() => setOpen(null), CLOSE_DELAY)
  }

  function go(id) {
    setOpen(null)
    setMobileOpen(false)
    onSelect(id)
  }

  function onTriggerClick(label) {
    // A mouse has already opened the menu by hovering; touch and keyboard toggle it
    setOpen((current) => (pointer.current !== 'mouse' && current === label ? null : label))
    pointer.current = ''
  }

  const panel = items.find((i) => i.label === open && i.entries)
  // Open menus are solid for legibility; the bar alone is frosted once scrolled
  const solid = open || mobileOpen
  const frosted = !atTop && !solid

  return (
    <>
      <div className={`sn__scrim${panel ? ' is-shown' : ''}`} onClick={() => setOpen(null)} />
      <header
        className={`sn${solid ? ' sn--solid' : ''}${frosted ? ' sn--frosted' : ''}${hidden && !mobileOpen ? ' sn--hidden' : ''}`}
        onMouseEnter={keepOpen}
        onMouseLeave={closeSoon}
        onFocus={() => setHidden(false)}
        onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null) }}
      >
        <div className="sn__bar">
          <a className="sn__logo" href="#">{brand}</a>

          <nav className="sn__links" aria-label="Main">
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`sn__link${open === item.label ? ' is-open' : ''}`}
                aria-expanded={item.entries ? open === item.label : undefined}
                onPointerDown={(e) => { pointer.current = e.pointerType }}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(item.entries ? item.label : null) }}
                onClick={() => (item.entries ? onTriggerClick(item.label) : go(item.id))}
              >
                {item.label}
                {item.entries && <Icon name="expand_more" />}
              </button>
            ))}
          </nav>

          <div className="sn__actions">
            <button type="button" className="sn__icon-btn" onClick={onToggleTheme} aria-label="Toggle light/dark mode">
              <Icon name={theme === 'light' ? 'dark_mode' : 'light_mode'} />
            </button>
            <button type="button" className="sn__cta" onClick={() => go(onContact)}>
              Book a call
              <span className="sn__chip"><Icon name="arrow_forward" /></span>
            </button>
            <button
              type="button"
              className="sn__icon-btn sn__burger"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Menu"
            >
              <Icon name={mobileOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </div>

        {panel && (
          <div className={`sn__panel${feature ? ' sn__panel--feature' : ''}`} key={panel.label}>
            <div className="sn__intro">
              <p className="sn__eyebrow">{panel.label}</p>
              <p className="sn__blurb">{panel.blurb}</p>
              <button type="button" className="sn__all" onClick={() => go(panel.id)}>
                {panel.all} <Icon name="arrow_forward" />
              </button>
            </div>
            <div className="sn__grid">
              {panel.entries.map((entry) => (
                <button key={entry.title} type="button" className="sn__entry" onClick={() => go(panel.id)}>
                  <span className="sn__entry-icon"><Icon name={entry.icon} /></span>
                  <span>
                    <span className="sn__entry-title">{entry.title}</span>
                    <span className="sn__entry-desc">{entry.desc}</span>
                  </span>
                </button>
              ))}
            </div>
            {feature && (
              <button type="button" className="sn__feature" onClick={() => { setOpen(null); feature.onSelect() }}>
                <img src={feature.image} alt="" />
                <span className="sn__feature-eyebrow">{feature.eyebrow}</span>
                <span className="sn__feature-title">{feature.title}</span>
              </button>
            )}
          </div>
        )}

        {mobileOpen && (
          <nav className="sn__mobile" aria-label="Main">
            {items.map((item) => (
              <button key={item.label} type="button" className="sn__mobile-link" onClick={() => go(item.id)}>
                {item.label}
                <Icon name="arrow_forward" />
              </button>
            ))}
            <button type="button" className="sn__cta sn__cta--block" onClick={() => go(onContact)}>
              Book a call
              <span className="sn__chip"><Icon name="arrow_forward" /></span>
            </button>
          </nav>
        )}
      </header>
    </>
  )
}
