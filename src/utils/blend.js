/**
 * Canvas-based image blending engine.
 *
 * Given two HTMLImageElements, a blend ratio (0..1) and a style preset,
 * produce a new fused image on a canvas using a combination of compositing
 * modes, color grading, and per-style filters.
 *
 * This is the deterministic "AI fallback" that always works in-browser.
 */

const TARGET_SIZE = 768

export const STYLE_PRESETS = [
  {
    id: 'realistic',
    label: 'Realistic',
    description: 'Soft luminance blend with natural color grading.',
    composite: 'screen',
    filter: 'saturate(110%) contrast(108%)',
    finishFilter: 'contrast(102%) brightness(102%)',
    overlayHex: '#1a1f2e',
    overlayAlpha: 0.05,
  },
  {
    id: 'anime',
    label: 'Anime',
    description: 'High-saturation overlay with crisp edges.',
    composite: 'overlay',
    filter: 'saturate(155%) contrast(118%)',
    finishFilter: 'saturate(125%) contrast(112%) brightness(105%)',
    overlayHex: '#ff6ec4',
    overlayAlpha: 0.08,
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    description: 'Neon difference blend with magenta + cyan glow.',
    composite: 'difference',
    filter: 'saturate(160%) hue-rotate(20deg) contrast(120%)',
    finishFilter: 'saturate(140%) contrast(115%)',
    overlayHex: '#7f5af0',
    overlayAlpha: 0.18,
  },
  {
    id: 'fantasy',
    label: 'Fantasy',
    description: 'Dreamy soft-light blend with warm bloom.',
    composite: 'soft-light',
    filter: 'saturate(120%) contrast(105%) brightness(105%)',
    finishFilter: 'saturate(115%) brightness(108%)',
    overlayHex: '#ffb86b',
    overlayAlpha: 0.1,
  },
]

export function getPreset(id) {
  return STYLE_PRESETS.find((p) => p.id === id) ?? STYLE_PRESETS[0]
}

/**
 * Compute output dimensions that fit both images while staying within
 * a reasonable bounding box for the browser canvas.
 */
function computeOutputSize(imgA, imgB, max = TARGET_SIZE) {
  // Use the average aspect ratio so the result feels balanced.
  const arA = imgA.naturalWidth / imgA.naturalHeight
  const arB = imgB.naturalWidth / imgB.naturalHeight
  const ar = (arA + arB) / 2

  let width
  let height
  if (ar >= 1) {
    width = max
    height = Math.round(max / ar)
  } else {
    height = max
    width = Math.round(max * ar)
  }
  return { width, height }
}

/**
 * Draw an image onto a canvas using cover-fit (no distortion, fills the canvas).
 */
function drawCover(ctx, img, w, h, filter = 'none') {
  const ar = img.naturalWidth / img.naturalHeight
  const targetAr = w / h
  let dw
  let dh
  let dx = 0
  let dy = 0
  if (ar > targetAr) {
    dh = h
    dw = h * ar
    dx = (w - dw) / 2
  } else {
    dw = w
    dh = w / ar
    dy = (h - dh) / 2
  }
  ctx.save()
  ctx.filter = filter
  ctx.drawImage(img, dx, dy, dw, dh)
  ctx.restore()
}

/**
 * Mix two images together onto a result canvas.
 * Returns the canvas; the caller can render or export it.
 */
export function mixImages({ imgA, imgB, ratio = 0.5, presetId = 'realistic' }) {
  if (!imgA || !imgB) throw new Error('Two images required to mix.')
  const preset = getPreset(presetId)
  const { width, height } = computeOutputSize(imgA, imgB)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  // 1) Fill with deep base so transparent regions blend predictably.
  ctx.fillStyle = '#0a0a14'
  ctx.fillRect(0, 0, width, height)

  // 2) Draw image A with style-specific filter.
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  drawCover(ctx, imgA, width, height, preset.filter)

  // 3) Draw image B with the chosen composite mode at the user-defined alpha.
  //    Ratio controls how strongly B overlays A.
  ctx.globalCompositeOperation = preset.composite
  ctx.globalAlpha = clamp(ratio, 0, 1)
  drawCover(ctx, imgB, width, height, preset.filter)

  // 4) Add a second pass: alpha blend B over A using the inverse ratio
  //    so that the slider always has a visible effect even when the
  //    composite mode is non-linear.
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = clamp(ratio * 0.45, 0, 0.6)
  drawCover(ctx, imgB, width, height, preset.filter)

  // 5) Apply preset overlay tint (subtle color grade).
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = preset.overlayAlpha
  ctx.fillStyle = preset.overlayHex
  ctx.fillRect(0, 0, width, height)

  // 6) Final tonemap pass: render the canvas to itself through a filter
  //    to bake in the finishing color grade.
  if (preset.finishFilter && preset.finishFilter !== 'none') {
    const tmp = document.createElement('canvas')
    tmp.width = width
    tmp.height = height
    const tctx = tmp.getContext('2d')
    tctx.filter = preset.finishFilter
    tctx.drawImage(canvas, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(tmp, 0, 0)
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'

  return canvas
}

/**
 * Convert a canvas to a downloadable PNG blob URL.
 */
export function canvasToPngUrl(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null)
          return
        }
        resolve(URL.createObjectURL(blob))
      },
      'image/png',
      0.95,
    )
  })
}

/**
 * Convert a canvas to a small base64 thumbnail for history previews.
 */
export function canvasToThumb(canvas, size = 192) {
  const ar = canvas.width / canvas.height
  const tmp = document.createElement('canvas')
  if (ar >= 1) {
    tmp.width = size
    tmp.height = Math.round(size / ar)
  } else {
    tmp.height = size
    tmp.width = Math.round(size * ar)
  }
  const ctx = tmp.getContext('2d')
  ctx.drawImage(canvas, 0, 0, tmp.width, tmp.height)
  return tmp.toDataURL('image/jpeg', 0.7)
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}
