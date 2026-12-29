import { Pixel, clamp, cos, floor, min, mix, random, round, sin, type Point, type Random } from './pixel'
import { pine, profile } from './ridges'
import type { Layout } from './layout'

function houses(p: Pixel, x: number, y: number, s: number, rng: Random, night: boolean) {
  const wall = night ? '#202859' : '#452861'
  const tile = night ? '#171e4a' : '#2c1d51'
  const rim = night ? '#576599' : '#a35277'
  p.rect(x, y - s, s * 1.6, s, wall)
  p.poly(
    [
      [x - 1, y - s],
      [x + 1, y - s - 1.6],
      [x + s * 1.6 - 1, y - s - 1.6],
      [x + s * 1.6 + 1, y - s + 1],
      [x - 1, y - s + 1],
    ],
    tile,
  )
  p.rect(x + 1, y - s - 2, s * 1.32, 1, rim)
  p.rect(x + s * 1.6 - 1, y - s + 1, 1, s - 1, rim)
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < s * 1.5 - 1; i += 2) {
      if (rng() > 0.42) p.dot(x + i, y - s + 1 + row * 2, rng() > 0.3 ? '#ffb668' : '#fff3aa')
    }
    if (s <= 3) break
  }
}

function forest(p: Pixel, l: Layout, rng: Random, which: number) {
  const { pad, horizon, w, h, night, portrait } = l
  const near = which === 1
  const right = which === 2
  const base = horizon + h * (near ? 0.102 : right ? 0.072 : 0.035)
  const end = (near ? 0.365 : right ? 0.263 : 0.493) * w * (1 - 0.36 * portrait)
  const col = night ? (near ? '#171b47' : '#252b60') : near ? '#251c51' : '#492963'
  const edge = night ? '#6774ad' : '#af5c91'
  const pts: Point[] = [
    [-0.1, 0.22],
    [0, 0.192],
    [0.22, 0.129],
    [0.36, 0.083],
    [0.5, 0.065],
    [0.64, 0.043],
    [0.79, 0.014],
    [0.88, 0.017],
    [1, 0],
  ]
  const heights = profile(
    pts.map(([x, y]) => [x * end + pad, base - y * h * (1 - portrait * 0.45)]),
    round(end + pad) + 2,
    rng,
    0.34,
  )
  const mirror = (x: number) => (right ? p.width - x : x)
  for (let i = 0; i < end + pad; i++) {
    const x = mirror(i),
      t = clamp((i - pad) / end)
    const bottom = base + (1 - t) * 3
    const tint = mix(col, edge, near ? t ** 2 * 0.14 : t ** 3 * 0.48)
    const y = min(heights[i], bottom - 1)
    p.rect(x, y, 1, bottom - y, tint)
    const height = (near ? 27 : 15) * (1.1 - t * 0.83) * (1 - portrait * 0.41)
    if (rng() > 0.22) pine(p, x, y + 1, height * (0.24 + rng() ** 2), rng, tint)
    // Broken reflections on the leeward edge of the lake.
    if (rng() < 0.34) {
      p.rect(x, bottom, 2 + rng() * 10, 1, tint)
      p.rect(x, bottom + 1 + rng() * 5, 1 + rng() * 10, 1, tint + '96')
    }
  }
  for (let k = 0; k < round(end / 5.5); k++) {
    const d = rng()
    const x = mirror(pad + d * end)
    const at = base + (1 - d) * 3
    const y = at - (1 - d) * h * 0.046 * rng()
    if (d < 0.37 || d > 0.946) continue
    if (rng() > 0.4 && d < 0.84 && !near) {
      houses(p, x, y, rng() * 3 + 2, rng, night)
    }
    const lamp = rng() > 0.4 ? '#ffd188' : '#f38c67'
    p.glow(x, y - 1, 4, '#ff8a35', 0.4)
    p.rect(x, y - 1, rng() > 0.73 ? 2 : 1, 1, lamp)
    for (let j = 1; j < 9; j++) {
      if (rng() > 0.6) continue
      p.rect(x + rng() * 3 - 2, at + 1 + j * 1.4, 1 + rng() * 3, 1, lamp + (j < 4 ? 'ad' : '65'))
    }
  }
}

export function* prepareShore(l: Layout) {
  const { w, h, pad, horizon, night, portrait } = l
  const rng = random(3839)
  const shore = new Pixel(w + pad * 2, h)
  for (const k of [0, 2, 1]) {
    forest(shore, l, rng, k)
    yield
  }

  const front = new Pixel(w + pad * 2, h + pad)
  const dark = night ? '#080d29' : '#110f32'
  const accent = night ? '#243364' : '#382460'
  const end = w * (0.482 - 0.17 * portrait) + pad
  const points: Point[] = [
    [-0.04, 0.205],
    [0, 0.205],
    [0.24, 0.184],
    [0.47, 0.125],
    [0.51, 0.113],
    [0.69, 0.1],
    [0.76, 0.043],
    [0.87, 0.031],
    [1, 0],
  ]
  const ys = profile(
    points.map(([x, y]) => [x * end, h + h * 0.035 - y * h]),
    round(end) + 2,
    rng,
    0.46,
  )
  for (let k = 0; k < 2; k++) {
    const base = k === 0 ? accent : dark
    const edge = k === 0 ? (night ? '#384d89' : '#69418f') : accent
    let batch = 0
    for (let x = 0; x < end; x += rng() * 5 + 0.75) {
      if (++batch % 20 === 0) yield
      const t = x / end
      const y = ys[floor(x)] + k * 12
      const height = (0.025 + (1 - t) ** 1.22 * (0.16 + rng() * 0.25)) * h * (1 - portrait * 0.26)
      pine(front, x, y + 2, height * (0.2 + rng() * 0.54 + (0.4 - k * 0.27)), rng, base, edge)
    }
  }
  for (let x = 0; x < end; x++) {
    if (x % 48 === 0) yield
    front.rect(x, ys[x], 1, h + pad - ys[x], dark)
    if (rng() > 0.66) pine(front, x, ys[x] + 4, (1 - x / end) * 61 * rng(), rng, dark)
  }
  const bigTrees = [
    [0.009, 0.475],
    [0.059, 0.315],
    [0.094, 0.21],
    [0.15, 0.256],
    [0.191, 0.142],
    [0.24, 0.127],
    [0.312, 0.11],
  ]
  for (const [t, height] of bigTrees) {
    const x = round(pad + t * w * (1 - portrait * 0.45))
    pine(front, x, ys[x] + 10, h * height * (1 - 0.38 * portrait), rng, dark, accent)
  }
  // A few distant, warm lights blink along the shore.
  const lamps = Array.from({ length: 17 }, () => ({
    x: w * rng() * 0.344 * (1 - portrait * 0.34),
    y: horizon + rng() * 32 - 4,
    phase: rng() * 8,
  }))
  return {
    foreground: front,
    render(p: Pixel, time: number, dx: number, dy: number) {
      p.paste(shore, -pad + dx * 0.42, dy * 0.16)
      for (const pt of lamps) {
        const x = pt.x + dx * 0.42,
          y = pt.y + dy * 0.16
        const a = clamp(0.44 + sin(pt.phase + time * 1.52) * 0.32 + cos(pt.phase * 5 + time * 0.6) * 0.26)
        p.glow(x, y, 3, '#ff762e', a * 0.7)
        p.ctx.globalAlpha = a
        p.dot(x, y, '#ffef92')
        p.ctx.globalAlpha = 1
      }
    },
  }
}
