export default function HistoryPanel({ items, onSelect, onClear }) {
  if (!items?.length) return null
  return (
    <section className="history">
      <div className="history-header">
        <h3>Recent mixes</h3>
        <button type="button" className="history-clear" onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="history-grid">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="history-item"
              onClick={() => onSelect(item)}
              title={item.prompt || 'Mixed image'}
            >
              <img src={item.thumb} alt="" />
              <span className="history-meta">
                <span className="history-preset">{item.presetId}</span>
                <span className="history-ratio">{item.ratio}%</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
