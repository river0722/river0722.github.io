import { Pixel, abs, clamp, cos, floor, mod, random, round, sin, sparkle } from './pixel'
import type { Layout } from './layout'

export function prepareWind(l: Layout) {
  const { w, h, night, sx, sy, portrait } = l
  const rng = random(303)
  const flock = [
    [0, 0, 4],
    [-10, 3, 3],
    [-16, 7, 2],
    [-9, -5, 2],
    [-20, -8, 3],
    [-28, -6, 2],
    [-25, 4, 2],
  ]
  const light = night ? '#6dfdff' : '#ffc351'
  const motes = Array.from({ length: round(w * 0.15) }, () => ({
    x: rng() * w,
    y: h * (0.723 + rng() * 0.28),
    phase: rng() * 28,
    size: rng() ** 2,
    speed: 0.6 + rng() * 1.2,
  }))
  return {
    birds(p: Pixel, t: number) {
      const k = (t * 0.017 + 0.397) % 1
      const x = sx + (k - 0.5) * w * 0.86
      const y = sy - h * (0.136 + 0.036 * cos(t * 0.37)) + 3 * sin(t * 0.51)
      if (k < 0.14 || k > 0.87) return
      p.ctx.globalAlpha = clamp((0.36 - abs(k - 0.5)) * 6) * (night ? 0.6 : 0.9)
      for (const [u, v, s] of flock) {
        const tx = x + u + sin(t * 0.85 + v) * 3
        const ty = y + v + sin(t + u) * 1.7
        const flap = sin(t * 5.6 + u * 0.41)
        const col = night ? '#141b4e' : '#402459'
        const size = s * (1 - portrait * 0.27)
        const tip = (0.29 + flap * 0.47) * size
        p.line(tx - size, ty - tip, tx - 2, ty - size * 0.28, col)
        p.line(tx - 2, ty - size * 0.28, tx, ty, col)
        p.line(tx, ty, tx + 1, ty - size * 0.3, col)
        p.line(tx + 1, ty - size * 0.3, tx + size * 0.89, ty - tip - 0.6, col)
      }
      p.ctx.globalAlpha = 1
    },
    air(p: Pixel, t: number, dx: number, dy: number) {
      for (const m of motes) {
        const now = t * m.speed + m.phase
        const x = mod(m.x + dx * 1.5 + cos(now * 0.64) * 6 + t * 1.24, w)
        const y = m.y + dy * 2 + sin(now * 0.74) * 6
        if (x > w * 0.32 && x < w * 0.71 && y < h * 0.921) continue
        const a = clamp(0.41 + 0.66 * sin(now))
        if (a < 0.01) continue
        p.ctx.globalAlpha = a
        if (m.size > 0.32) p.glow(x, y, 3 + m.size * 3, light, 0.55)
        p.dot(x, y, night ? '#a4ffff' : '#ffde81')
        if (m.size > 0.67 && a > 0.84) sparkle(p, x, y, 1, '#fff7ba')
      }
      for (let i = 0; i < 10; i++) {
        const tx = mod(i * 23.61 + t * (7 + (i % 4)), w + 40) - 20
        const y = h * (0.412 + mod(i * 4.217, 1) * 0.58) + 13 * sin(tx * 0.06 + i) + (t % 1) * 0.1
        if (tx > w * 0.32 && tx < w * 0.8) continue
        const x = tx + dx * 2
        p.ctx.globalAlpha = 0.38 + 0.43 * sin(t * 1.7 + i) ** 2
        p.line(x, y, x + cos(t * 3 + i) * 1.8, y + sin(t * 2 + i) * 0.93, light)
      }
      p.ctx.globalAlpha = 1
    },
  }
}

export type Tap = { x: number; y: number; start: number; kind: 'heart' | 'water' | 'star' }

export function drawTap(p: Pixel, tap: Tap, t: number, night: boolean) {
  const age = (t - tap.start) / 1.18
  if (age >= 1 || age < 0) return
  const { x, y, kind } = tap
  const c = night ? '#9ee7ff' : '#ffe784'
  p.ctx.globalAlpha = clamp(2 - 2 * age)
  if (kind === 'heart') {
    const tx = round(x + sin(age * 6) * 2)
    const ty = round(y - age * 15)
    const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
    heart.forEach((row, j) =>
      [...row].forEach((value, i) => {
        if (value === '1') {
          p.rect(tx + 2 * i - 6, ty + 2 * j + 1, 2, 2, '#962344')
          p.rect(tx + 2 * i - 6, ty + 2 * j, 2, 2, i === 1 && j === 1 ? '#fff3c2' : '#ff5e59')
        }
      }),
    )
  }
  if (kind === 'water') {
    for (let i = 0; i < 3; i++) {
      const progress = age - i * 0.15
      if (progress < 0) continue
      const len = progress ** 0.65 * 23
      for (let j = 0; j < 60; j++) {
        const theta = (j / 60) * 6.283
        if (cos(theta * 5 + age * 5) > 0.62) continue
        p.dot(x + len * cos(theta), y + len * 0.25 * sin(theta), c)
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const power = (1 - (1 - age) ** 3) * (11 + (i % 5) * 3)
    const theta = (i / 12) * 6.283 + t * 0.44
    const px = x + power * cos(theta)
    const py = y + power * sin(theta) - age * 6
    sparkle(p, px, py, floor((1 - age) * ((i % 3) + 0.7)), i % 2 ? c : '#fffce4')
  }
  p.ctx.globalAlpha = 1
}
