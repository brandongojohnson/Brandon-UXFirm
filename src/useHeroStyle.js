import { useCallback, useEffect, useRef, useState } from 'react'
import { onValue, ref, set } from 'firebase/database'
import { db } from './firebase'
import {
  DEFAULT_HERO_STYLE, cacheHeroStyle, clearLegacyHeroStyle, loadCachedHeroStyle, loadLegacyHeroStyle, parseHeroStyle,
} from './beamConfig'

const PATH = 'siteSettings/heroStyle'

// The hero's look as stored in the database. `update` publishes it to every visitor.
export default function useHeroStyle(canEdit) {
  const [style, setStyle] = useState(loadCachedHeroStyle)
  const [status, setStatus] = useState(null) // null | 'saving' | 'saved' | 'error'
  const unsaved = useRef(null)
  const timer = useRef(0)

  // Sliders fire continuously, so wait for them to settle before writing
  const update = useCallback((next) => {
    setStyle(next)
    setStatus('saving')
    unsaved.current = next
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        await set(ref(db, PATH), next)
        if (unsaved.current !== next) return
        unsaved.current = null
        cacheHeroStyle(next)
        clearLegacyHeroStyle()
        setStatus('saved')
      } catch {
        if (unsaved.current !== next) return
        unsaved.current = null
        setStatus('error')
      }
    }, 500)
  }, [])

  useEffect(() => onValue(ref(db, PATH), (snap) => {
    if (unsaved.current) return // don't overwrite an edit that is still being saved
    // Nothing published yet: publish what the owner had already chosen in this browser
    const legacy = !snap.exists() && canEdit ? loadLegacyHeroStyle() : null
    if (legacy) {
      update(legacy)
      return
    }
    const next = snap.exists() ? parseHeroStyle(snap.val()) : DEFAULT_HERO_STYLE
    setStyle(next)
    cacheHeroStyle(next)
  }, () => { /* unreadable: keep the cached or default look */ }), [canEdit, update])

  return [style, update, status]
}
