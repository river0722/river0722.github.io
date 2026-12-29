import {
  Pixel,
  abs,
  clamp,
  floor,
  lerp,
  max,
  min,
  mix,
  random,
  round,
  sin,
  sparkle,
  type Point,
  type Random,
} from '../pixel'
import { pine, profile } from '../ridges'
import type { Land } from './atlas'

function cloud(
  p: Pixel,
  rng: Random,
  x: number,
  y: number,
  span: number,
  height: number,
  c: string,
  lining: string,
) {
  const bumps: Point[] = []
  for (let i = 0; i < 9; i++) {
    const u = i / 8
    bumps.push([x + span * (u - 0.5), y - height * (0.42 + rng() * 0.72) * sin(u * Math.PI)])
  }
  const edge = profile(bumps, p.width, rng, 1.25)
  const a = max(0, round(x - span * 0.5)),
    b = min(p.width, round(x + span * 0.5))
  for (let j = a; j < b; j += 2) {
    const top = round(edge[j]),
      d = y - top
    if (d < 1) continue
    p.rect(j, top, 2, d, c)
    if (d > 4 && rng() > 0.25) p.rect(j, y - 1, 2, 1, lining)
  }
  for (let i = 0; i < 14; i++) {
    const u = x + (rng() - 0.56) * span,
      v = y + round(rng() * height * 0.35)
    p.rect(u, v, 2 + rng() * span * 0.19, 1, i % 4 ? c : lining)
  }
}

function paintSky(p: Pixel, scene: Land) {
  const { w, h, sky, sun, horizon, light, night, seed, place } = scene
  const rng = random(seed)
  const tall = place === 'lighthouse'
  const y = round(horizon * (tall ? 0.794 : place === 'railway' ? 0.64 : 0.728))
  const radius = night ? (tall ? 13 : 10) : tall ? 20 : 16
  const halo = night ? '#68d9ff' : sky[3]
  p.rect(
    0,
    0,
    w,
    h,
    p.gradient(0, horizon, [
      [0, sky[0]],
      [0.42, sky[1]],
      [0.78, sky[2]],
      [1, sky[3]],
    ]),
  )
  p.glow(sun, y, horizon * 1.12, halo, 0.67, 0.9)
  p.glow(sun, y, radius * 3.15, halo, 0.78)
  p.glow(sun, y, radius * 1.58, light, 0.84)
  for (let i = 0; i < w * (tall ? 0.84 : 0.55); i++) {
    const a = rng() * w,
      b = rng() ** 1.24 * horizon * 0.82
    p.ctx.globalAlpha = rng() * 0.78 * (1 - (0.65 * b) / horizon) + 0.13
    if (i % 15 === 0) {
      sparkle(p, a, b, rng() > 0.62 ? 2 : 1, light)
      p.glow(a, b, 6, light, 0.37)
    } else p.dot(a, b, i % 3 ? '#fce8ff' : '#94deff')
  }
  p.ctx.globalAlpha = 1
  // Cut a crescent out of a separate sprite to preserve the sky behind it.
  if (night) {
    const moon = new Pixel(33, 33)
    moon.oval(16, 16, radius, radius, light)
    moon.ctx.globalCompositeOperation = 'destination-out'
    moon.oval(21, 12, radius - 1, radius - 1, light)
    p.paste(moon, sun - 16, y - 16)
  } else {
    p.oval(
      sun,
      y,
      radius,
      radius,
      p.gradient(y - radius, y + radius, [
        [0, '#ffffec'],
        [0.56, '#fffbca'],
        [1, '#ffdc95'],
      ]),
    )
  }
  for (let i = 0; i < round(w / 21) + 4; i++) {
    const x = rng() * w,
      cy = round((0.23 + rng() * 0.667) * horizon)
    const close = abs(x - sun) / horizon
    if (close < 0.24 && cy < y + radius * 0.36) continue
    const size = (0.36 + rng() * 0.78) * clamp(close, 0.36, 1)
    p.ctx.globalAlpha = 0.35 + rng() * 0.43
    cloud(
      p,
      rng,
      x,
      cy,
      28 + size * 74,
      2 + size ** 2 * 14,
      mix(sky[1], sky[4], (cy / horizon) * 0.87),
      mix(sky[2], sky[3], 0.71),
    )
  }
  for (let i = 0; i < w * 0.12; i++) {
    const x = rng() * w
    p.ctx.globalAlpha = rng() * 0.56
    p.rect(x, horizon * (0.34 + rng() * 0.58), 2 + rng() ** 2 * 24, 1, mix(sky[2], sky[3], 0.64))
  }
  p.ctx.globalAlpha = 1
}

// Midpoint displacement is shared with the cliffs on the home page. Colour
// individual rock faces in short slanting strokes, with snow on the high ridges.
function ridge(p: Pixel, l: Land, rng: Random, near: boolean) {
  const { w, horizon, sky, relief, night, sun, place } = l
  const snow = place === 'cablecar' || place === 'observatory' || place === 'falls' || place === 'radio'
  const gap = near ? 48 : 61
  const pts: Point[] = []
  for (let x = -gap, i = 0; x < w + gap * 2; x += gap, i++) {
    const xx = x + round(rng() * gap * 0.63)
    const away = clamp(abs(xx - sun) / 103, 0.23, 1)
    const peak =
      (i % 2 ? 0.7 + rng() * 0.45 : 0.27 + rng() * 0.42) * horizon * (near ? 0.224 : 0.442) * relief
    pts.push([xx, horizon - peak * away - 2])
  }
  const top = profile(pts, w, rng, near ? 0.95 : 1.24)
  const shadow = near ? sky[5] : sky[4]
  const sunlit = mix(sky[3], shadow, 0.35)
  const face = mix(shadow, sky[2], near ? 0.17 : 0.45)
  const base = p.gradient(horizon - 48, horizon, [
    [0, shadow],
    [0.76, shadow],
    [1, face],
  ])
  for (let x = 0; x < w; x++) {
    const y = round(top[x])
    p.rect(x, y, 1, horizon - y + 1, base)
    if (!near && y < horizon - 14) {
      const dir = x < sun ? 1 : -1
      const steep = top[clamp(x - dir * 6, 0, w - 1)] < y + 2
      const length = round(1 + rng() ** 2 * (steep ? 12 : 5))
      const c = snow && y < horizon - 25 ? (night ? '#9dc3f8' : '#ffe0dc') : sunlit
      p.ctx.globalAlpha = steep ? 0.63 : 0.31
      p.line(x, y, x - dir * length * 0.65, y + length, c)
      p.ctx.globalAlpha = 0.38
      p.line(x, y + length + 1, x - dir * 2, y + length + 3, face)
      p.ctx.globalAlpha = 1
    }
    if (near && rng() < 0.58) pine(p, x, y + 1, 1 + rng() ** 2 * 5, rng, shadow)
  }
  const light = night ? '#739fea' : sky[3]
  p.ctx.save()
  p.ctx.beginPath()
  p.ctx.rect(0, 0, w, horizon)
  p.ctx.clip()
  p.glow(sun, horizon - 7, near ? 98 : 124, light, near ? 0.37 : 0.43, 0.3)
  p.ctx.restore()
}

function lake(p: Pixel, l: Land, rng: Random) {
  const { w, h, horizon, sun, sky, night } = l
  const hue = mix(sky[4], sky[2], 0.36)
  const gleam = night ? '#b6faff' : '#ffe5a3'
  p.rect(
    0,
    horizon,
    w,
    h - horizon,
    p.gradient(horizon, h, [
      [0, hue],
      [0.54, sky[5]],
      [1, sky[6]],
    ]),
  )
  // Avoid sampling the visible canvas or reading pixels back from the GPU.
  const mirror = new Pixel(w, h - horizon)
  const c = mirror.ctx
  c.translate(0, h - horizon)
  c.scale(1, -1)
  c.drawImage(p.canvas, 0, 2 * horizon - h, w, h - horizon, 0, 0, w, h - horizon)
  p.ctx.globalAlpha = 0.48
  for (let i = 0; i < h - horizon; i++) {
    const ripple = round((rng() - 0.5) * (3 + i * 0.42))
    p.ctx.drawImage(mirror.canvas, 0, i, w, 1, ripple, horizon + i, w, 1)
  }
  p.ctx.globalAlpha = 1
  p.glow(sun, horizon, 73, sky[3], 0.78, 0.8)
  for (let i = 0; i < w * 0.78; i++) {
    const x = rng() * w,
      y = horizon + rng() * (h - horizon)
    p.ctx.globalAlpha = 0.18 + rng() * 0.51
    p.rect(x, y, 1 + rng() ** 2 * 12, 1, rng() < 0.5 ? sky[2] : sky[5])
  }
  for (let i = 0; i < 125; i++) {
    const dy = rng() ** 1.4 * (h - horizon)
    p.ctx.globalAlpha = (0.63 + 0.37 * rng()) * (1 - dy / (h - horizon))
    p.rect(
      sun - 3 + (rng() - 0.5) * (23 + dy * 0.55),
      horizon + dy,
      1 + rng() ** 2 * 9,
      1,
      i % 2 ? gleam : '#ffffe9',
    )
  }
  p.ctx.globalAlpha = 1
}

export function* distance(l: Land) {
  const p = new Pixel(l.w, l.h)
  const rng = random(766 + l.seed)
  paintSky(p, l)
  yield
  ridge(p, l, rng, false)
  yield
  ridge(p, l, rng, true)
  // Distant village windows tracing the shoreline.
  for (let i = 0; i < l.w / 9; i++) {
    const x = floor(rng() * l.w)
    if (abs(x - l.sun) < 52 || (l.place === 'lighthouse' && x < l.w * 0.45)) continue
    const y = l.horizon - 1 - round(2 + rng() ** 2 * 4)
    const roof = l.sky[6]
    p.rect(x - 2, y, 6, l.horizon - y, roof)
    p.poly(
      [
        [x - 3, y],
        [x, y - 3],
        [x + 4, y],
      ],
      roof,
    )
    p.rect(x, y + 1, rng() > 0.72 ? 2 : 1, 1, '#ffda8c')
    p.glow(x, y + 1, 4, l.fire, 0.42)
  }
  yield
  lake(p, l, rng)
  return p
}

export function* foreslope(l: Land) {
  const p = new Pixel(l.w, l.h)
  const { w, h, horizon, ink, sky, night, place } = l
  const rng = random(l.seed + 17)
  const ice = place === 'cablecar'
  const lip = place === 'lighthouse' ? h - 14 : horizon + 35
  for (let k = 0; k < 2; k++) {
    const col = k ? ink : sky[6]
    const edge = ice ? '#abcffa' : mix(col, sky[2], 0.36)
    for (let x = 0; x < w; x++) {
      if (x && x % 96 === 0) yield
      const d = abs(x / w - 0.5) * 2
      const y = round(
        lip +
          k * 8 -
          (18 + 16 * sin(l.seed + x / 151)) * d ** 4 -
          16 * d ** 7 +
          sin(x * 0.046) * 2 +
          rng() * 1.6,
      )
      p.rect(x, y, 1, h - y, col)
      if (rng() > 0.65) {
        const height = 3 + rng() ** 2 * (d ** 9 * (k ? 86 : 48) + 5)
        pine(p, x, y + 2, height, rng, col, edge, x < w / 2 ? 1 : -1)
      }
      if (rng() < 0.23 && d > 0.61) {
        const tip = y - 1 - rng() * 7
        p.line(x, y, x + 1, tip, edge)
        p.rect(x, tip, rng() < 0.62 ? 1 : 2, 1, night ? '#a2c6ff' : rng() < 0.47 ? '#ff9c96' : '#ffdb81')
      }
    }
  }
  return p
}

// The foreground is a cut bank, with a band of turf and exposed stone.
export function bank(p: Pixel, l: Land, x: number, y: number, left: number, right: number, flower = false) {
  const { sky, ink, seed } = l
  const rnd = random(seed + left)
  const rim = mix(sky[2], sky[5], 0.44)
  const points: Point[] = [
    [x - left - 18, y + 30],
    [x - left, y + 3],
    [x - left + 13, y],
    [x + right - 9, y],
    [x + right, y + 4],
    [x + right + 13, y + 20],
  ]
  const ledge = profile(points, p.width, rnd, 0.6)
  for (let i = max(0, x - left - 18); i < min(x + right + 13, l.w); i++) {
    const a = round(ledge[i]),
      b = lerp(0.3, 1, rnd())
    p.rect(i, a, 1, l.h - a, ink)
    p.rect(i, a, 1, 3 + b * 8, sky[6])
    if (rnd() < 0.7) p.rect(i, a, 1, 1 + b * 2, rim)
    if (rnd() < 0.57) p.rect(i, a + 5 + rnd() * 7, 1, b * 10, sky[5])
    if (flower && rnd() < 0.34) {
      const yy = a - 2 - rnd() ** 2 * 7
      p.line(i, a, i - 1, yy, '#5b6282')
      p.rect(i - 1, yy, 1 + rnd(), 1 + rnd(), ['#ffaf5c', '#fb8bae', '#ffffb1', '#ae9afb'][floor(rnd() * 4)])
    }
  }
  for (let i = 0; i < 13; i++) {
    const a = x + (i % 2 ? right - 8 : -left + 7) + (rnd() - 0.5) * 13
    pine(p, a, y + 6, 8 + rnd() ** 2 * 33, rnd, sky[6], rim, i % 2 ? -1 : 1)
  }
}
