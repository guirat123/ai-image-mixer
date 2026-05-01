/**
 * Load an HTMLImageElement from a File or Blob.
 */
export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve({ image: img, url, name: file.name })
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`Failed to load image: ${file.name}`))
    }
    img.src = url
  })
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']

export function isAcceptedImage(file) {
  if (!file) return false
  if (ACCEPTED.includes(file.type)) return true
  // Some browsers report empty type for webp on drop; check extension fallback.
  return /\.(jpe?g|png|webp)$/i.test(file.name || '')
}

/**
 * Sample dominant color and average brightness from an image.
 * Used to inform the prompt and pick blend defaults.
 */
export function analyzeImage(img, sampleSize = 64) {
  const canvas = document.createElement('canvas')
  canvas.width = sampleSize
  canvas.height = sampleSize
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize)
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize)

  let r = 0
  let g = 0
  let b = 0
  let bright = 0
  const total = sampleSize * sampleSize
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
    bright += (data[i] + data[i + 1] + data[i + 2]) / 3
  }
  r = Math.round(r / total)
  g = Math.round(g / total)
  b = Math.round(b / total)
  bright = bright / total / 255 // 0..1

  const hue = rgbToHueName(r, g, b)
  const tone = bright > 0.6 ? 'bright' : bright < 0.35 ? 'moody' : 'balanced'

  return {
    rgb: [r, g, b],
    brightness: bright,
    dominantHex: rgbToHex(r, g, b),
    hue,
    tone,
  }
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}

function rgbToHueName(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  if (d < 18) {
    if (max < 60) return 'shadowy'
    if (max > 200) return 'luminous'
    return 'neutral'
  }
  let h
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h = h * 60
  if (h < 0) h += 360
  if (h < 20 || h >= 340) return 'crimson'
  if (h < 50) return 'amber'
  if (h < 80) return 'golden'
  if (h < 160) return 'verdant'
  if (h < 200) return 'teal'
  if (h < 260) return 'azure'
  if (h < 300) return 'violet'
  return 'magenta'
}
