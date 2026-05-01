export default function DownloadButton({ resultUrl, filename = 'ai-image-mixer.png' }) {
  const disabled = !resultUrl
  return (
    <a
      className={`download-button ${disabled ? 'is-disabled' : ''}`}
      href={disabled ? undefined : resultUrl}
      download={disabled ? undefined : filename}
      aria-disabled={disabled}
      onClick={(e) => {
        if (disabled) e.preventDefault()
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3v12" />
        <path d="m6 9 6 6 6-6" />
        <path d="M5 21h14" />
      </svg>
      <span>Download PNG</span>
    </a>
  )
}
