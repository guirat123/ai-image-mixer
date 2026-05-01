export default function BlendSlider({ value, onChange, disabled }) {
  return (
    <div className={`slider-wrap ${disabled ? 'is-disabled' : ''}`}>
      <div className="slider-header">
        <label htmlFor="blend-slider" className="slider-label">
          Blend strength
        </label>
        <span className="slider-value" aria-live="polite">
          {value}%
        </span>
      </div>
      <input
        id="blend-slider"
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="slider"
        aria-label="Blend strength between the two images"
      />
      <div className="slider-axis" aria-hidden="true">
        <span>Image 1</span>
        <span>Image 2</span>
      </div>
    </div>
  )
}
