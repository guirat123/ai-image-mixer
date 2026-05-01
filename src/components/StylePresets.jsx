import { STYLE_PRESETS } from '../utils/blend.js'

export default function StylePresets({ value, onChange, disabled }) {
  return (
    <div className={`presets ${disabled ? 'is-disabled' : ''}`}>
      <div className="presets-header">
        <span className="presets-label">Style preset</span>
      </div>
      <div className="presets-grid" role="radiogroup" aria-label="Style preset">
        {STYLE_PRESETS.map((p) => {
          const selected = p.id === value
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`preset ${selected ? 'is-selected' : ''}`}
              onClick={() => onChange(p.id)}
              disabled={disabled}
              title={p.description}
            >
              <span className={`preset-swatch preset-swatch-${p.id}`} aria-hidden="true" />
              <span className="preset-name">{p.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
