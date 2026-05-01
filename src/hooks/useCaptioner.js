import { useCallback, useRef, useState } from 'react'

/**
 * Lazy image captioner backed by Transformers.js.
 *
 * The model (~250MB) is fetched only the first time the user opts in, so the
 * initial page load stays fast. Falls back gracefully if the model can't run
 * in this browser (e.g. no SharedArrayBuffer / no WebGPU on a mobile browser).
 */
const MODEL_ID = 'Xenova/vit-gpt2-image-captioning'

export function useCaptioner() {
  const pipeRef = useRef(null)
  const loadingPromiseRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const ensure = useCallback(() => {
    if (pipeRef.current) return Promise.resolve(pipeRef.current)
    if (loadingPromiseRef.current) return loadingPromiseRef.current

    setStatus('loading')
    setError(null)
    const promise = (async () => {
      try {
        const { pipeline, env } = await import('@huggingface/transformers')
        // Allow browser-cached models; disable local file lookup.
        env.allowLocalModels = false

        const pipe = await pipeline('image-to-text', MODEL_ID, {
          progress_callback: (p) => {
            if (p?.progress != null) setProgress(p.progress)
          },
        })
        pipeRef.current = pipe
        setStatus('ready')
        return pipe
      } catch (err) {
        console.error('[captioner] failed to load:', err)
        setStatus('error')
        setError(err?.message || 'Failed to load captioning model.')
        // Allow a future retry by clearing the cached promise.
        loadingPromiseRef.current = null
        throw err
      }
    })()

    loadingPromiseRef.current = promise
    return promise
  }, [])

  const caption = useCallback(
    async (imgEl) => {
      const pipe = await ensure()
      try {
        // Transformers.js accepts an ImageBitmap-compatible input. We pass the
        // image's src URL (data: or blob:) which it can fetch directly.
        const result = await pipe(imgEl.src)
        const text = Array.isArray(result) ? result[0]?.generated_text : result?.generated_text
        return text?.trim() || null
      } catch (err) {
        console.error('[captioner] inference failed:', err)
        setError(err?.message || 'Captioning failed.')
        return null
      }
    },
    [ensure],
  )

  // Trigger model fetch without running inference (so progress is visible
  // immediately when the user opts in).
  const prefetch = useCallback(() => {
    ensure().catch(() => {})
  }, [ensure])

  return { status, progress, error, caption, prefetch }
}
