export default function Header() {
  return (
    <header className="header">
      <div className="header-mark" aria-hidden="true">
        <span className="mark-dot mark-dot-a" />
        <span className="mark-dot mark-dot-b" />
      </div>
      <div className="header-title">
        <h1>AI Image Mixer</h1>
        <p className="header-sub">
          Drag, drop, and fuse two images into a new creation. Runs fully in your browser — no API keys.
        </p>
      </div>
    </header>
  )
}
