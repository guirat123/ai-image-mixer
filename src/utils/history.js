const KEY = 'ai-image-mixer:history:v1'
const MAX = 10

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.slice(0, MAX)
  } catch {
    return []
  }
}

export function saveHistoryItem(item) {
  const list = loadHistory()
  const next = [item, ...list].slice(0, MAX)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Quota exceeded — drop oldest until it fits.
    let trimmed = next
    while (trimmed.length > 1) {
      trimmed = trimmed.slice(0, trimmed.length - 1)
      try {
        localStorage.setItem(KEY, JSON.stringify(trimmed))
        return trimmed
      } catch {
        // continue trimming
      }
    }
  }
  return next
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
