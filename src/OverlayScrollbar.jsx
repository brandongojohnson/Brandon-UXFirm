import { useEffect, useRef } from 'react'
import './OverlayScrollbar.css'

const HIDE_AFTER = 900
const MIN_THUMB = 48
const INSET = 2

/**
 * A macOS-style page scrollbar: floats over the content, shows while scrolling and
 * fades out afterwards. The page still scrolls natively; this only draws the thumb
 * (index.css hides the browser's own page scrollbar).
 */
export default function OverlayScrollbar() {
  const trackRef = useRef(null)
  const thumbRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    const track = trackRef.current
    const thumb = thumbRef.current
    let hideTimer = 0
    let frame = 0
    let drag = null // { pointerY, scrollY } when the thumb was grabbed

    const measure = () => {
      const view = window.innerHeight
      const max = root.scrollHeight - view
      const space = view - INSET * 2
      const size = Math.max(MIN_THUMB, (space * view) / root.scrollHeight)
      return { view, max, size, travel: space - size }
    }

    const draw = () => {
      frame = 0
      const { max, size, travel } = measure()
      track.hidden = max <= 0
      if (max <= 0) return
      const progress = Math.min(1, Math.max(0, window.scrollY / max))
      thumb.style.height = `${size}px`
      thumb.style.transform = `translateY(${INSET + progress * travel}px)`
    }
    const schedule = () => { frame ||= requestAnimationFrame(draw) }

    const hideSoon = () => {
      clearTimeout(hideTimer)
      // Fades even with the pointer resting on it; only a held thumb keeps it up
      hideTimer = setTimeout(() => {
        if (!drag) track.classList.remove('is-visible', 'is-hovered')
      }, HIDE_AFTER)
    }
    const show = () => {
      track.classList.add('is-visible')
      hideSoon()
    }

    const onScroll = () => { schedule(); show() }
    const onHover = () => { track.classList.add('is-hovered'); show() }
    const onLeave = () => { if (!drag) track.classList.remove('is-hovered'); hideSoon() }

    const onPointerDown = (e) => {
      if (e.button !== 0) return
      e.preventDefault() // don't start a text selection
      if (e.target !== thumb) {
        // Clicking the track pages towards the pointer
        const direction = e.clientY < thumb.getBoundingClientRect().top ? -1 : 1
        window.scrollBy({ top: direction * window.innerHeight * 0.9, behavior: 'smooth' })
        return
      }
      drag = { pointerY: e.clientY, scrollY: window.scrollY }
      thumb.setPointerCapture(e.pointerId)
      track.classList.add('is-dragging')
    }
    const onPointerMove = (e) => {
      if (!drag) return
      const { max, travel } = measure()
      if (travel <= 0) return
      // 'instant' overrides the page's smooth scrolling, which would lag behind the pointer
      window.scrollTo({ top: drag.scrollY + ((e.clientY - drag.pointerY) / travel) * max, behavior: 'instant' })
    }
    const onPointerUp = () => {
      if (!drag) return
      drag = null
      track.classList.remove('is-dragging')
      hideSoon()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', schedule)
    // Page height changes as content loads or the route changes
    const resizer = new ResizeObserver(schedule)
    resizer.observe(document.body)
    track.addEventListener('pointerenter', onHover)
    track.addEventListener('pointermove', onHover)
    track.addEventListener('pointerleave', onLeave)
    track.addEventListener('pointerdown', onPointerDown)
    thumb.addEventListener('pointermove', onPointerMove)
    thumb.addEventListener('lostpointercapture', onPointerUp)
    draw()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', schedule)
      resizer.disconnect()
      track.removeEventListener('pointerenter', onHover)
      track.removeEventListener('pointermove', onHover)
      track.removeEventListener('pointerleave', onLeave)
      track.removeEventListener('pointerdown', onPointerDown)
      thumb.removeEventListener('pointermove', onPointerMove)
      thumb.removeEventListener('lostpointercapture', onPointerUp)
      clearTimeout(hideTimer)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="overlay-scrollbar" ref={trackRef} aria-hidden="true">
      <div className="overlay-scrollbar__thumb" ref={thumbRef} />
    </div>
  )
}
