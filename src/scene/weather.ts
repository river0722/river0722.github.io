import { Pixel, cos, sin, random, round, mod, clamp, sparkle, abs } from './pixel'
import type { Layout } from './layout'

export const skies = [
  { key: 'wind', label: '微风' },
  { key: 'rain', label: '细雨' },
  { key: 'snow', label: '飘雪' },
] as const
export type Weather = (typeof skies)[number]['key']

export function prepareWeather(l: Layout) {
  const { w, h, night, horizon, portrait, seatX, seatY, sx, sy } = l
  const rand = random(907)
  const flakes = Array.from({ length: round(w * 0.62) }, () => ({
    x: rand() * w,
    y: rand() * h,
    depth: rand() ** 1.6,
    phase: rand() * 6.28,
    tint: rand(),
  }))
  const ripples = Array.from({ length: round(w * 0.094) }, () => {
    const f = rand() ** 1.55
    return {
      x: w * (0.34 + rand() * 0.33),
      y: horizon + 3 + f * (h - horizon) * 0.75,
      phase: rand() * 24,
      k: 1 + f * 2,
    }
  })
  const mist = new Pixel(w, h)
  const mistHue = night ? '#92c9fa' : '#f5c6ff'
  for (let i = 0; i < 15; i++) {
    const rad = w * (0.18 + rand() * 0.27)
    mist.glow(rand() * w, horizon - 7 + rand() * 28, rad, mistHue, 0.1 + rand() * 0.23, 14 / rad)
  }
  const veil = new Pixel(w, h)
  veil.rect(
    0,
    0,
    w,
    h,
    veil.gradient(0, h, [
      [0, night ? '#060e32a8' : '#1a205394'],
      [0.5, '#30487852'],
      [0.75, '#47749a33'],
      [1, '#1f2d575a'],
    ]),
  )
  const leaves = Array.from({ length: portrait ? 7 : 14 }, () => ({
    x: rand() * w,
    y: rand() * h,
    phase: rand() * 6.28,
    d: rand(),
    tint: rand(),
  }))
  const rainTint = night ? '#a5eaff' : '#e5dfff'
  const snowTint = night ? '#c9faff' : '#fff7fa'
  return {
    hills(p: Pixel, t: number, rain: number, snow: number) {
      if (rain + snow < 0.001) return
      const ctx = p.ctx
      ctx.globalAlpha = clamp(rain * 0.64 + snow * 0.83)
      p.paste(mist, round(sin(t * 0.11) * 12), 0)
      ctx.globalAlpha = 1
    },
    water(p: Pixel, t: number, rain: number) {
      if (rain < 0.001) return
      const c = p.ctx
      for (const v of ripples) {
        const phase = mod(t * (1.3 + v.k * 0.29) + v.phase, 1.24)
        if (phase > 1) continue
        const len = round((1 + phase ** 0.83 * 3.7) * v.k)
        c.globalAlpha = rain * (0.64 - 0.57 * phase)
        p.rect(v.x - len, v.y, round(len * 0.72) + 1, 1, rainTint)
        p.rect(v.x + len * 0.33, v.y, round(len * 0.69), 1, rainTint)
        if (len > 4) p.rect(v.x - len * 0.45, v.y + 1, len * 0.9, 1, rainTint)
        if (phase < 0.23) p.dot(v.x, v.y - sin(phase * 12) * v.k, '#fbfcff')
      }
      c.globalAlpha = 1
    },
    foreground(p: Pixel, t: number, rain: number, snow: number, dx: number) {
      const c = p.ctx
      const breeze = clamp(1 - rain - snow)
      if (breeze > 0.01) {
        for (const v of leaves) {
          const d = v.d
          const drift = t * (12 + d * 26)
          const y = mod(v.y + t * (4 + d * 11) + sin(t * 1.25 + v.phase) * 7, h + 15)
          const x = mod(v.x + drift + sin(t * 0.86 + v.phase) * 9 + dx * d * 3, w + 20) - 10
          const nearTitle = portrait ? y < h * 0.47 : x < w * 0.506 && y < h * 0.68
          const strength = clamp((y / h - 0.14) * 2.4) * (nearTitle ? 0.23 : 1)
          if (strength < 0.015 || (abs(x - sx) < 35 && abs(y - sy) < 40)) continue
          c.globalAlpha = breeze * strength * (0.45 + 0.53 * d)
          const flutter = t * 3.6 + v.phase
          const color = night ? (v.tint < 0.55 ? '#90f1ff' : '#e3b2ff') : v.tint < 0.4 ? '#ffda83' : '#ffa0ad'
          const u = cos(flutter) * (1 + d * 2)
          const v2 = sin(flutter * 0.83) * (1 + d)
          p.line(x - u, y - v2, x + u, y + v2, color)
          if (d > 0.49) {
            p.line(
              x - u * 0.5,
              y + 1 - v2 * 0.5,
              x + u * 0.5,
              y + 1 + v2 * 0.5,
              night ? '#6588fd' : '#ff745d',
            )
            p.dot(x, y, '#fff1cf')
          }
        }
      }
      if (rain > 0.001 || snow > 0.001) {
        c.globalAlpha = clamp(rain + 0.45 * snow)
        p.paste(veil)
        if (snow > 0.001) {
          c.globalAlpha = snow * 0.14
          p.rect(0, 0, w, h, night ? '#6888da' : '#adcaff')
        }
        for (const f of flakes) {
          const { depth: d, phase } = f
          const spread = dx * d * 1.8
          if (rain > 0.001) {
            const travel = t * (184 + 238 * d)
            const x = mod(f.x + travel * 0.258 + spread + sin(t * 1.4) * 6, w + 14) - 7
            const y = mod(f.y + travel, h + 18) - 9
            const len = 3 + round(d * 9)
            c.globalAlpha = rain * (0.1 + 0.33 * d)
            p.line(x - len * 0.25, y - len, x, y, rainTint)
            if (d > 0.83) p.dot(x, y, '#ffffff')
          }
          if (snow > 0.001) {
            const x =
              mod(
                f.x +
                  t * (4 + 13 * d) +
                  spread +
                  sin(t * (0.77 + d * 0.3) + phase) * (0.7 + 5 * d) +
                  sin(t * 0.29) * 9,
                w + 8,
              ) - 4
            const y = mod(f.y + t * (11 + d * 36) + cos(t + phase) * 3, h + 10) - 5
            const face = abs(x - seatX) < 27 && abs(y - seatY + 22) < 23
            const opacity = portrait ? (y < h * 0.47 ? 0.54 : 1) : x < w * 0.5 && y < h * 0.67 ? 0.53 : 1
            c.globalAlpha = snow * (0.33 + 0.58 * d) * (face ? 0.27 : opacity)
            if (d > 0.963) {
              sparkle(p, x, y, 1 + sin(t * 1.32 + phase) * 0.65, snowTint)
              p.glow(x, y, 4, '#9adfff', 0.55)
            } else if (d > 0.73) p.rect(x, y, 2, 2, '#f8fdff')
            else p.dot(x, y, f.tint > 0.7 ? '#b0e6ff' : snowTint)
          }
        }
      }
      c.globalAlpha = 1
    },
  }
}
