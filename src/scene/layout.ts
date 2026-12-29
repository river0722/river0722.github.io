import { lerp, max, min, round } from './pixel'

export function layout(width: number, height: number, night: boolean) {
  const aspect = width / height
  const shortLandscape = (aspect > 1.2 && height <= 600) || (width > height && height <= 500)
  const portrait = !shortLandscape && (aspect <= 1.2 || width <= 760) ? 1 : 0
  const h = 338 + portrait * 76
  const w = max(145, round(h * aspect))
  const pad = 16
  const sx = round(w * lerp(0.677, 0.414, portrait))
  const sy = round(h * lerp(0.49, 0.594, portrait))
  const radius = round(min(h * (portrait ? 0.069 : 0.076), w * 0.118))
  const horizon = round(h * lerp(0.662, 0.706, portrait))
  const seatX = round(w * lerp(0.771, 0.74, portrait))
  const seatY = round(h * lerp(0.771, 0.805, portrait))
  return { w, h, pad, sx, sy, radius, horizon, portrait, night, seatX, seatY }
}

export type Layout = ReturnType<typeof layout>
