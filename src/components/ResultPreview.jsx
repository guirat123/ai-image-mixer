import { useEffect, useRef } from 'react'

export default function ResultPreview({ resultUrl, prompt, busy }) {
  const figureRef = useRef(null)

  // Re-trigger fade-in animation each time a new result lands.
  useEffect(() => {
    if (!figureRef.current) return
    if (resultUrl) {
      figureRef.current.classList.remove('animate-in')
      // force reflow
      void figureRef.current.offsetWidth
      figureRef.current.classList.add('animate-in')
    }
  }, [resultUrl])

  return (
    <div className="result">
      <div className="result-header">
        <h2>Generated image</h2>
      </div>
      <figure ref={figureRef} className="result-frame">
        {busy && (
          <div className="result-overlay" aria-live="polite">
            <span className="spinner spinner-lg" aria-hidden="true" />
            <span>Generating…</span>
          </div>
        )}
        {resultUrl ? (
          <img className="result-image" src={resultUrl} alt="Mixed result" />
        ) : (
          !busy && (
            <div className="result-placeholder">
              <div className="result-placeholder-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="9" cy="9" r="1.6" />
                  <path d="m21 16-5-5-9 9" />
                </svg>
              </div>
              <p>Drop two images and tap <em>Mix</em> to see your fusion here.</p>
            </div>
          )
        )}
      </figure>
      {prompt && (
        <p className="result-prompt" title="Generated prompt">
          <span className="result-prompt-label">Prompt</span>
          <span className="result-prompt-body">{prompt}</span>
        </p>
      )}
    </div>
  )
}
