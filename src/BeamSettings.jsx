import { BEAM_STYLES, DEFAULT_SUBHEADING, styleDefaults } from './beamConfig'
import './BeamSettings.css'

const SUB_CONTROLS = [
  { key: 'opacity', label: 'Text opacity' },
  { key: 'shadow', label: 'Drop shadow opacity' },
]

const STATUS_TEXT = {
  saving: 'Saving…',
  saved: 'Saved for all visitors',
  error: 'Not saved. Check your database rules.',
}

export default function BeamSettings({
  settings, onChange, subheading, subDefaults, onSubheadingChange, onReset, saveStatus, onClose,
}) {
  const { style } = settings
  const current = settings[style]
  const { presets, swatch, colorLabels, controls } = BEAM_STYLES[style]
  const set = (patch) => onChange({ ...settings, [style]: { ...current, ...patch } })

  return (
    <div className="beam-settings" id="beam-settings" role="dialog" aria-label="Hero settings">
      <div className="beam-settings__head">
        <span>Hero settings</span>
        <button type="button" className="beam-settings__close" onClick={onClose} aria-label="Close hero settings">
          <span className="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      </div>

      <p className={`beam-settings__status${saveStatus === 'error' ? ' is-error' : ''}`} role="status">
        {STATUS_TEXT[saveStatus] ?? 'Changes apply to all visitors'}
      </p>

      <div className="beam-settings__label">Subheading</div>
      {SUB_CONTROLS.map(({ key, label }) => {
        const value = subheading[key] ?? subDefaults[key]
        return (
          <div key={key} className="beam-settings__row">
            <label htmlFor={`sub-${key}`}>{label}</label>
            <output>{Math.round(value * 100)}%</output>
            <input
              id={`sub-${key}`}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={value}
              onChange={(e) => onSubheadingChange({ ...subheading, [key]: Number(e.target.value) })}
            />
          </div>
        )
      })}

      <div className="beam-settings__label beam-settings__label--divided">Beams</div>
      <div className="beam-settings__styles" role="group" aria-label="Beam style">
        {Object.entries(BEAM_STYLES).map(([key, { label }]) => (
          <button key={key} type="button" aria-pressed={key === style} onClick={() => onChange({ ...settings, style: key })}>
            {label}
          </button>
        ))}
      </div>

      <div className="beam-settings__presets" role="group" aria-label="Colour presets">
        {Object.entries(presets).map(([name, colors]) => (
          <button
            key={name}
            type="button"
            className="beam-settings__preset"
            aria-pressed={colors.join() === current.colors.join()}
            onClick={() => set({ colors })}
          >
            <span style={{ background: `linear-gradient(135deg, ${colors[swatch[0]]}, ${colors[swatch[1]]})` }} />
            {name}
          </button>
        ))}
      </div>

      <div className="beam-settings__colors">
        {colorLabels.map((label, i) => (
          <label key={label}>
            <input
              type="color"
              value={current.colors[i]}
              onChange={(e) => set({ colors: current.colors.map((c, n) => (n === i ? e.target.value : c)) })}
            />
            {label}
          </label>
        ))}
      </div>

      {controls.map(({ key, label, min, max, step, format }) => (
        <div key={key} className="beam-settings__row">
          <label htmlFor={`beam-${key}`}>{label}</label>
          <output>{format(current[key])}</output>
          <input
            id={`beam-${key}`}
            type="range"
            min={min}
            max={max}
            step={step}
            value={current[key]}
            onChange={(e) => set({ [key]: Number(e.target.value) })}
          />
        </div>
      ))}

      <button
        type="button"
        className="beam-settings__reset"
        onClick={() => onReset({ ...settings, [style]: styleDefaults(style) }, DEFAULT_SUBHEADING)}
      >
        Reset to default
      </button>
    </div>
  )
}
