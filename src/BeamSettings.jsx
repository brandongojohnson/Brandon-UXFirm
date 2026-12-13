import { BEAM_STYLES, styleDefaults } from './beamConfig'
import './BeamSettings.css'

export default function BeamSettings({ settings, onChange, onClose }) {
  const { style } = settings
  const current = settings[style]
  const { presets, swatch, colorLabels, controls } = BEAM_STYLES[style]
  const set = (patch) => onChange({ ...settings, [style]: { ...current, ...patch } })

  return (
    <div className="beam-settings" id="beam-settings" role="dialog" aria-label="Beam settings">
      <div className="beam-settings__head">
        <span>Beam settings</span>
        <button type="button" className="beam-settings__close" onClick={onClose} aria-label="Close beam settings">
          <span className="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      </div>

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

      <button type="button" className="beam-settings__reset" onClick={() => set(styleDefaults(style))}>
        Reset to default
      </button>
    </div>
  )
}
