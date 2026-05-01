import { getPreset } from './blend.js'

/**
 * Build a creative fusion prompt from analyses of two images and a style preset.
 * If captions from a captioning model are provided, they take precedence as the
 * "subjects" of each image.
 */
export function buildPrompt({ analysisA, analysisB, captionA, captionB, presetId, ratio }) {
  const preset = getPreset(presetId)
  const subjA = captionA?.trim() || describe(analysisA)
  const subjB = captionB?.trim() || describe(analysisB)

  const dominantSide =
    ratio < 0.4 ? 'leaning toward the first' : ratio > 0.6 ? 'leaning toward the second' : 'balanced between both'

  const styleClause = styleClauseFor(preset.id)

  return `A creative fusion of ${subjA} and ${subjB}, ${dominantSide}, ${styleClause}, highly detailed, cinematic lighting, surreal hybrid.`
}

function describe(a) {
  if (!a) return 'an unknown subject'
  return `a ${a.tone} ${a.hue}-toned scene`
}

function styleClauseFor(id) {
  switch (id) {
    case 'anime':
      return 'anime-inspired with vibrant cel-shaded colors and crisp outlines'
    case 'cyberpunk':
      return 'cyberpunk neon aesthetic with magenta and cyan glow'
    case 'fantasy':
      return 'dreamlike fantasy painting with soft volumetric light'
    case 'realistic':
    default:
      return 'photorealistic with naturalistic color grading'
  }
}
