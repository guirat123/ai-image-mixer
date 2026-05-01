import { useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import DropZone from './components/DropZone.jsx'
import BlendSlider from './components/BlendSlider.jsx'
import StylePresets from './components/StylePresets.jsx'
import MixButton from './components/MixButton.jsx'
import ResultPreview from './components/ResultPreview.jsx'
import DownloadButton from './components/DownloadButton.jsx'
import AdvancedToggle from './components/AdvancedToggle.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'
import { useCaptioner } from './hooks/useCaptioner.js'
import { mixImages, canvasToPngUrl, canvasToThumb } from './utils/blend.js'
import { analyzeImage } from './utils/image.js'
import { buildPrompt } from './utils/prompt.js'
import { clearHistory, loadHistory, saveHistoryItem } from './utils/history.js'
import './styles/App.css'

export default function App() {
  const [imgA, setImgA] = useState(null)
  const [imgB, setImgB] = useState(null)
  const [ratio, setRatio] = useState(50)
  const [presetId, setPresetId] = useState('realistic')
  const [resultUrl, setResultUrl] = useState(null)
  const [busy, setBusy] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [promptEnabled, setPromptEnabled] = useState(false)
  const [history, setHistory] = useState(() => loadHistory())
  const [error, setError] = useState(null)

  const captioner = useCaptioner()

  const canMix = !!(imgA && imgB) && !busy

  // Revoke any object URL we own when unmounted or replaced.
  useEffect(() => {
    return () => {
      if (resultUrl?.startsWith('blob:')) URL.revokeObjectURL(resultUrl)
    }
  }, [resultUrl])

  const onMix = useCallback(async () => {
    if (!imgA || !imgB) return
    setBusy(true)
    setError(null)
    try {
      // Run analysis in parallel with optional captioning.
      const analysisA = analyzeImage(imgA.image)
      const analysisB = analyzeImage(imgB.image)

      let captionA = null
      let captionB = null
      if (promptEnabled) {
        try {
          const [a, b] = await Promise.all([
            captioner.caption(imgA.image),
            captioner.caption(imgB.image),
          ])
          captionA = a
          captionB = b
        } catch {
          // Already surfaced via captioner.error; continue with heuristic prompt.
        }
      }

      const newPrompt = buildPrompt({
        analysisA,
        analysisB,
        captionA,
        captionB,
        presetId,
        ratio: ratio / 100,
      })

      const canvas = mixImages({
        imgA: imgA.image,
        imgB: imgB.image,
        ratio: ratio / 100,
        presetId,
      })

      const url = await canvasToPngUrl(canvas)
      if (resultUrl?.startsWith('blob:')) URL.revokeObjectURL(resultUrl)
      setResultUrl(url)
      setPrompt(newPrompt)

      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        thumb: canvasToThumb(canvas),
        full: url,
        ratio,
        presetId,
        prompt: newPrompt,
        createdAt: Date.now(),
      }
      const next = saveHistoryItem({
        ...item,
        // Persist a small thumbnail only — full URLs are blob: and won't survive a reload.
        full: undefined,
      })
      setHistory(next || [item, ...history].slice(0, 10))
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Something went wrong while mixing.')
    } finally {
      setBusy(false)
    }
  }, [imgA, imgB, ratio, presetId, promptEnabled, captioner, history, resultUrl])

  const onSelectHistory = useCallback((item) => {
    setPresetId(item.presetId)
    setRatio(item.ratio)
    setPrompt(item.prompt || '')
  }, [])

  const onClearHistory = useCallback(() => {
    clearHistory()
    setHistory([])
  }, [])

  const onPromptEnabledChange = useCallback(
    (next) => {
      setPromptEnabled(next)
      // Eagerly start loading so the model is ready when the user clicks Mix.
      if (next && captioner.status === 'idle') {
        captioner.prefetch()
      }
    },
    [captioner],
  )

  const filename = useMemo(() => {
    const a = imgA?.name?.split('.')?.[0] || 'image1'
    const b = imgB?.name?.split('.')?.[0] || 'image2'
    return `${sanitize(a)}__${sanitize(b)}__${presetId}.png`
  }, [imgA, imgB, presetId])

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <span className="bg-orb bg-orb-1" />
        <span className="bg-orb bg-orb-2" />
        <span className="bg-orb bg-orb-3" />
      </div>

      <main className="container">
        <Header />

        <section className="workspace">
          <div className="upload-row">
            <DropZone
              id="image1"
              label="Drop first image"
              value={imgA}
              onChange={setImgA}
            />
            <div className="upload-divider" aria-hidden="true">
              <span className="plus">+</span>
            </div>
            <DropZone
              id="image2"
              label="Drop second image"
              value={imgB}
              onChange={setImgB}
            />
          </div>

          <div className="controls">
            <BlendSlider value={ratio} onChange={setRatio} disabled={busy} />
            <StylePresets value={presetId} onChange={setPresetId} disabled={busy} />
          </div>

          <AdvancedToggle
            promptEnabled={promptEnabled}
            onPromptEnabledChange={onPromptEnabledChange}
            captionerStatus={captioner.status}
            captionerProgress={captioner.progress}
            captionerError={captioner.error}
          />

          <div className="actions">
            <MixButton onClick={onMix} disabled={!canMix} busy={busy} />
            <DownloadButton resultUrl={resultUrl} filename={filename} />
          </div>

          {error && <p className="app-error">{error}</p>}

          <ResultPreview resultUrl={resultUrl} prompt={prompt} busy={busy} />
        </section>

        <HistoryPanel items={history} onSelect={onSelectHistory} onClear={onClearHistory} />

        <footer className="footer">
          <span>
            Built with React, Canvas, and Transformers.js — runs entirely in your browser.
          </span>
        </footer>
      </main>
    </div>
  )
}

function sanitize(name) {
  return name.replace(/[^a-z0-9-_]+/gi, '-').slice(0, 24) || 'image'
}
