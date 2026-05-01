export default function MixButton({ onClick, disabled, busy }) {
  return (
    <button
      type="button"
      className={`mix-button ${busy ? 'is-busy' : ''}`}
      onClick={onClick}
      disabled={disabled || busy}
    >
      <span className="mix-button-glow" aria-hidden="true" />
      <span className="mix-button-label">
        {busy ? (
          <>
            <span className="spinner" aria-hidden="true" />
            <span>Generating…</span>
          </>
        ) : (
          <>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2Z" />
            </svg>
            <span>Mix Images</span>
          </>
        )}
      </span>
    </button>
  )
}
