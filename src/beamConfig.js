
const percent = (v) => `${Math.round(v * 100)}%`
const pixels = (v) => `${v}px`

const speed = { key: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, format: (v) => `${v.toFixed(1)}×` }
const brightness = { key: 'brightness', label: 'Brightness', min: 0.2, max: 1.6, step: 0.05, format: percent }
const refraction = { key: 'refraction', label: 'Refraction', min: 0, max: 1, step: 0.05, format: percent }
const grain = { key: 'grain', label: 'Grain', min: 0, max: 3, step: 0.1, format: percent }

// Each style keeps its own settings, controls and colour presets
export const BEAM_STYLES = {
  columns: {
    label: 'Columns',
    colorLabels: ['Top left', 'Top right', 'Bottom', 'Corner'],
    // Which two colours to show on a preset's swatch
    swatch: [1, 2],
    presets: {
      Aurora: ['#1f5e69', '#5ecca8', '#9e99e3', '#a18059'],
      Ocean: ['#123a7a', '#3aa0ff', '#2fd4d4', '#5a62d6'],
      Ember: ['#6b1f2a', '#ff8a4c', '#d9486e', '#e0b04a'],
      Mono: ['#4a4a4a', '#c9c9c9', '#8c8c8c', '#6a6a6a'],
    },
    controls: [
      { key: 'width', label: 'Beam width', min: 60, max: 320, step: 5, format: pixels },
      speed,
      brightness,
      { key: 'edges', label: 'Edge contrast', min: 0, max: 3, step: 0.1, format: percent },
      refraction,
      grain,
    ],
    defaults: { width: 150, speed: 1, brightness: 1, edges: 1, refraction: 0.6, grain: 1 },
  },
  wave: {
    label: 'Wave',
    colorLabels: ['Deep', 'Main', 'Accent', 'Glow'],
    swatch: [1, 2],
    presets: {
      Lagoon: ['#0c3550', '#1fc4dc', '#1c8f7e', '#4fe3f2'],
      Violet: ['#241a5c', '#7b6cf0', '#b354c9', '#b9aaff'],
      Ember: ['#4a1420', '#f0703c', '#c2365c', '#ffc36b'],
      Mono: ['#26282a', '#9a9d9f', '#5d6163', '#e4e6e7'],
    },
    controls: [
      { key: 'width', label: 'Rib width', min: 8, max: 60, step: 1, format: pixels },
      { key: 'height', label: 'Wave height', min: 0.25, max: 1, step: 0.01, format: percent },
      speed,
      brightness,
      { key: 'edges', label: 'Rib depth', min: 0, max: 1.3, step: 0.05, format: percent },
      refraction,
      grain,
    ],
    defaults: { width: 18, height: 0.62, speed: 1, brightness: 1, edges: 1, refraction: 0.5, grain: 1 },
  },
}

export function styleDefaults(style) {
  const { defaults, presets } = BEAM_STYLES[style]
  return { ...defaults, colors: Object.values(presets)[0] }
}

export const DEFAULT_BEAMS = {
  style: 'columns',
  columns: styleDefaults('columns'),
  wave: styleDefaults('wave'),
}

// Keeps only values that are in range, so stale or edited data can't break the shader
function restore(style, saved = {}) {
  const settings = styleDefaults(style)
  for (const { key, min, max } of BEAM_STYLES[style].controls) {
    if (Number.isFinite(saved[key])) settings[key] = Math.min(max, Math.max(min, saved[key]))
  }
  const { colors } = saved
  if (Array.isArray(colors) && colors.length === 4 && colors.every((c) => /^#[0-9a-f]{6}$/i.test(c))) {
    settings.colors = colors
  }
  return settings
}

function parseBeams(saved = {}) {
  return {
    style: Object.hasOwn(BEAM_STYLES, saved.style) ? saved.style : 'columns',
    // Settings saved before there were styles belong to Columns
    columns: restore('columns', saved.columns || saved),
    wave: restore('wave', saved.wave),
  }
}

// Subheading text and drop shadow opacity (0-1). null keeps the theme's own styling.
export const DEFAULT_SUBHEADING = { opacity: null, shadow: null }

function parseSubheading(saved = {}) {
  const valid = (v) => (Number.isFinite(v) && v >= 0 && v <= 1 ? v : null)
  return { opacity: valid(saved.opacity), shadow: valid(saved.shadow) }
}

// Everything the owner can change about the hero, shared with all visitors
export const BACKGROUNDS = ['beams', 'ascii', 'prism', 'galaxy', 'none']
export const DEFAULT_HERO_STYLE = { background: 'beams', beams: DEFAULT_BEAMS, subheading: DEFAULT_SUBHEADING }

export function parseHeroStyle(saved) {
  return {
    background: BACKGROUNDS.includes(saved?.background) ? saved.background : 'beams',
    beams: parseBeams(saved?.beams),
    subheading: parseSubheading(saved?.subheading),
  }
}

// Last published style, so returning visitors don't see the defaults flash first
const CACHE_KEY = 'heroStyle'

export function loadCachedHeroStyle() {
  try { return parseHeroStyle(JSON.parse(localStorage.getItem(CACHE_KEY))) } catch { return DEFAULT_HERO_STYLE }
}

export function cacheHeroStyle(style) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(style)) } catch { /* storage unavailable */ }
}

// Choices made before settings were shared lived only in this browser
const LEGACY_KEYS = ['heroBackground', 'heroBeams', 'heroSubheading']

export function loadLegacyHeroStyle() {
  try {
    const [background, beams, subheading] = LEGACY_KEYS.map((key) => localStorage.getItem(key))
    if (background === null && beams === null && subheading === null) return null
    return parseHeroStyle({
      background,
      beams: JSON.parse(beams) ?? undefined,
      subheading: JSON.parse(subheading) ?? undefined,
    })
  } catch {
    return null
  }
}

export function clearLegacyHeroStyle() {
  try { LEGACY_KEYS.forEach((key) => localStorage.removeItem(key)) } catch { /* storage unavailable */ }
}
