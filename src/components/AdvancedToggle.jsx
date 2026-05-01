export default function AdvancedToggle({
  promptEnabled,
  onPromptEnabledChange,
  captionerStatus,
  captionerProgress,
  captionerError,
}) {
  return (
    <div className="advanced">
      <label className="advanced-row">
        <input
          type="checkbox"
          checked={promptEnabled}
          onChange={(e) => onPromptEnabledChange(e.target.checked)}
        />
        <span className="advanced-label">
          <strong>Generate prompt with AI</strong>
          <em>
            Loads a small captioning model the first time (~250&nbsp;MB, cached). Runs in your browser.
          </em>
        </span>
      </label>
      {promptEnabled && captionerStatus === 'loading' && (
        <div className="advanced-status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading captioner… {Math.round((captionerProgress || 0) * 100)}%</span>
        </div>
      )}
      {promptEnabled && captionerStatus === 'error' && (
        <div className="advanced-status advanced-status-error">
          Couldn&apos;t load the captioning model{captionerError ? `: ${captionerError}` : '.'} The mixer will still work — prompts will be generated heuristically.
        </div>
      )}
    </div>
  )
}
