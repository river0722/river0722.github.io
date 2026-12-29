import { clamp, round, smooth } from './pixel'

interface Strip {
  left: number
  width: number
  sx: number
  sy: number
  sampleWidth: number
}

// Refract only the small part of the moving sky under the lens. The middle
// of each row has one slope, only the rounded ends need shorter strips.
// Keeping both canvases on a drawing path avoids a synchronous pixel readback.
export function makeLens(landscape: HTMLCanvasElement, surface: HTMLCanvasElement) {
  const target = surface.getContext('2d')!
  const source = document.createElement('canvas')
  const sampler = source.getContext('2d')!
  const border = 32
  const rows: Strip[][] = []
  let width = 0,
    height = 0,
    last = -200,
    strength = 1

  function prepare(w: number, h: number) {
    if (w !== width || h !== height) {
      width = surface.width = w
      height = surface.height = h
      source.width = w + border * 2
      source.height = h + border * 2
      target.imageSmoothingEnabled = false
    }
    const radius = Math.min(h, w) * 0.5
    const cap = Math.floor(radius)
    rows.length = 0
    for (let y = 0; y < h; y++) {
      const ny = y + 0.5 - radius
      const row: Strip[] = []
      // Precompute positions, including the extra sky bent into the glass rim.
      for (let x = 0; x < w;) {
        const size = x < cap ? Math.min(cap - x, 3) : x >= w - cap ? Math.min(w - x, 3) : w - 2 * cap
        const mid = x + size / 2
        const nx = mid - clamp(mid, radius, w - radius)
        const edge = smooth(clamp(1 - (radius - Math.hypot(nx, ny)) / 10))
        const offset = (strength * (22 * edge + 3.5 * Math.sin(edge * Math.PI))) / radius
        const zoom = 1 - strength * 0.042 * (1 - edge)
        const sx = border + w / 2 + (mid - w / 2) * zoom + nx * offset
        const sy = border + radius + ny * (1 - strength * 0.2 * (1 - edge) + offset)
        const sampleWidth = size * zoom
        row.push({ left: x, width: size, sx: sx - sampleWidth / 2, sy: Math.floor(sy), sampleWidth })
        x += size
      }
      rows.push(row)
    }
  }
  return function refract(now: number, still: boolean, bend = 1) {
    if (!still && now - last < 56) return
    last = now
    const rect = surface.getBoundingClientRect()
    if (rect.bottom < 0 || rect.width < 1 || rect.height < 1) return
    const w = round(rect.width),
      h = round(rect.height)
    if (w !== width || h !== height || strength !== bend) {
      strength = bend
      prepare(w, h)
    }
    const bounds = landscape.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const scaleX = landscape.width / bounds.width
    const scaleY = landscape.height / bounds.height
    sampler.drawImage(
      landscape,
      (rect.left - bounds.left - border) * scaleX,
      (rect.top - bounds.top - border) * scaleY,
      source.width * scaleX,
      source.height * scaleY,
      0,
      0,
      source.width,
      source.height,
    )
    for (let y = 0; y < h; y++) {
      const drift = still ? 0 : round(strength * Math.sin(y * 0.34 + now * 0.0028) * 1.3)
      for (const strip of rows[y]) {
        target.drawImage(
          source,
          strip.sx + drift,
          strip.sy,
          strip.sampleWidth,
          1,
          strip.left,
          y,
          strip.width,
          1,
        )
      }
    }
  }
}
