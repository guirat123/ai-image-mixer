import { useCallback, useId, useRef, useState } from 'react'
import { isAcceptedImage, loadImageFromFile } from '../utils/image.js'

export default function DropZone({ id, label, value, onChange }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [hover, setHover] = useState(false)
  const [error, setError] = useState(null)

  const handleFiles = useCallback(
    async (files) => {
      const file = files?.[0]
      if (!file) return
      if (!isAcceptedImage(file)) {
        setError('Only JPG, PNG, or WebP images are supported.')
        return
      }
      try {
        const loaded = await loadImageFromFile(file)
        setError(null)
        // Revoke the previous image's blob URL when replacing in-place.
        if (value?.url) URL.revokeObjectURL(value.url)
        onChange?.({ id, ...loaded })
      } catch (err) {
        setError(err.message || 'Failed to load image.')
      }
    },
    [id, onChange, value],
  )

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      setHover(false)
      handleFiles(e.dataTransfer?.files)
    },
    [handleFiles],
  )

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    setHover(true)
  }, [])

  const onDragLeave = useCallback(() => setHover(false), [])

  const onPaste = useCallback(
    (e) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type.startsWith('image/'),
      )
      if (item) {
        const file = item.getAsFile()
        if (file) handleFiles([file])
      }
    },
    [handleFiles],
  )

  const clear = useCallback(
    (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (value?.url) URL.revokeObjectURL(value.url)
      onChange?.(null)
      if (inputRef.current) inputRef.current.value = ''
    },
    [onChange, value],
  )

  return (
    <div className="dropzone-wrap">
      <label className="dropzone-label" htmlFor={inputId}>
        {label}
      </label>
      <div
        className={`dropzone ${hover ? 'is-hover' : ''} ${value ? 'has-image' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onPaste={onPaste}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        aria-label={`${label}. Click to choose, or drop an image here.`}
      >
        {value ? (
          <>
            <img className="dropzone-preview" src={value.url} alt="" />
            <button
              type="button"
              className="dropzone-clear"
              onClick={clear}
              aria-label="Remove image"
            >
              ×
            </button>
            <span className="dropzone-name" title={value.name}>
              {value.name}
            </span>
          </>
        ) : (
          <div className="dropzone-empty">
            <div className="dropzone-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 17V5" />
                <path d="m6 11 6-6 6 6" />
                <path d="M5 21h14" />
              </svg>
            </div>
            <div className="dropzone-text">
              <strong>Drop image here</strong>
              <span>or click to browse</span>
            </div>
            <div className="dropzone-formats">JPG · PNG · WebP</div>
          </div>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleFiles(e.target.files)}
          hidden
        />
      </div>
      {error && <p className="dropzone-error">{error}</p>}
    </div>
  )
}
