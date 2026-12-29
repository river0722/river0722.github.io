import {
  abs,
  clamp,
  cos,
  floor,
  lerp,
  max,
  min,
  Pixel,
  random,
  round,
  sin,
  type Point,
  type Random,
} from './pixel'
import type { Layout } from './layout'
import { pine, profile } from './ridges'

function stone(p: Pixel, x: number, y: number, size: number, rng: Random, colors: string[]) {
  const [ink, dark, mid, light, rim] = colors
  const w = round(size * (0.92 + rng() * 0.52)),
    h = round(size * (0.7 + rng() * 0.79))
  const a = w * (0.08 + rng() * 0.24),
    b = h * (0.13 + rng() * 0.18)
  const pts: Point[] = [
    [x + a, y],
    [x + w * 0.81, y - 1],
    [x + w, y + b],
    [x + w - 1, y + h * 0.76],
    [x + w * 0.7, y + h],
    [x + w * 0.12, y + h * 0.93],
    [x + 1, y + h * 0.62],
    [x, y + b],
  ]
  p.poly(pts, dark)
  p.poly(
    [
      [x, y + b],
      [x + a, y],
      [x + w * 0.81, y - 1],
      [x + w * 0.54, y + b],
      [x + w * 0.22, y + b * 1.24],
      [x + w * 0.24, y + h * 0.46],
      [x + 1, y + h * 0.68],
    ],
    mid,
  )
  p.poly(
    [
      [x + 1, y + b - 1],
      [x + a, y - 1],
      [x + w * 0.7, y - 1],
      [x + w * 0.57, y + b * 0.52],
      [x + w * 0.118, y + b],
    ],
    light,
  )
  p.poly(
    [
      [x + w * 0.23, y + h * 0.9],
      [x + w * 0.58, y + h * 0.39],
      [x + w * 0.37, y + h * 0.74],
      [x + w * 0.77, y + h * 0.46],
      [x + w * 0.88, y + h],
      [x + w * 0.39, y + h],
    ],
    ink,
  )
  if (size > 13) {
    p.stroke(
      [
        [x, y + b],
        [x + a, y],
        [x + w * 0.34, y],
      ],
      rim,
    )
    p.stroke(
      [
        [x + w * 0.61, y],
        [x + w * 0.54, y + b],
        [x + w * 0.37, y + h * 0.37],
      ],
      dark,
    )
  }
  for (let j = 0; j < w * 0.32; j++) {
    const u = rng(),
      v = rng()
    p.rect(
      x + w * u,
      y + h * v * 0.65,
      1 + rng() ** 2 * w * 0.15,
      1,
      rng() > 0.52 ? (v < 0.32 ? light : mid) : dark,
    )
  }
}

type Blade = { x: number; y: number; size: number; dir: number; shade: string; flower: string; phase: number }

export function prepareCliff(l: Layout) {
  const { w, h, seatX, seatY, night, pad, portrait } = l
  const rng = random(7879)
  const p = new Pixel(w + pad * 2, h + pad)
  const origin = seatX + pad
  const start = origin - 18
  const end = p.width
  const ink = night ? '#050922' : '#0d0d28'
  const deep = night ? '#0d143e' : '#18143b'
  const mid = night ? '#1a2052' : '#2e2158'
  const edge = night ? '#2e4171' : '#513070'
  const light = night ? '#5693b2' : '#ac527a'
  const gold = night ? '#8bdcf1' : '#ffa369'
  const stones = [ink, deep, mid, edge, light]
  const foliage = night
    ? ['#14204a', '#243465', '#37558b', '#518bb0']
    : ['#281f57', '#54306c', '#9e467a', '#ec765e']
  const trees = [
    [0.44, 0.185],
    [0.68, 0.275],
    [0.6, 0.223],
    [0.84, 0.4],
    [0.96, 0.55],
    [1.12, 0.655],
    [0.89, 0.317],
    [0.65, 0.165],
    [0.81, 0.21],
  ]

  for (const [u, r] of trees) {
    const tx = origin + (w - seatX) * u
    const tall = min(h * r, (tx - origin) * 2.03)
    const shadow = u < 0.8 ? deep : ink
    pine(p, tx, seatY + 3, tall, rng, shadow, u < 0.8 ? edge : mid, -1)
  }
  for (let xx = origin + 32; xx < end; xx += rng() * 3 + 1) {
    const k = clamp((xx - origin) / (w - seatX))
    pine(p, xx, seatY + 3, 11 + rng() ** 2 * 63 * k, rng, deep, mid, -1)
  }

  // The stream has undercut the upper ledge. Angular rock faces catch the last light.
  const top: Point[] = [
    [0, 0.005],
    [0.08, 0],
    [0.25, 0],
    [0.35, -0.003],
    [0.52, -0.014],
    [0.59, -0.008],
    [0.68, -0.024],
    [0.91, -0.043],
    [1, -0.062],
  ]
  const land = profile(
    top.map(([x, v]) => [lerp(start, end, x), seatY + v * h]),
    end + 1,
    rng,
    0.22,
  )
  for (let x = start; x < end; x++) p.rect(x, land[x], 1, p.height - land[x], ink)
  const layers = [
    [-13, 3, 16],
    [0, 6, 28],
    [21, 3, 24],
    [47, 1, 29],
    [75, -6, 27],
    [102, -7, 42],
    [-5, 25, 17],
    [12, 28, 41],
    [52, 23, 38],
    [-24, 39, 21],
    [-6, 36, 28],
    [-44, 56, 28],
    [-23, 55, 35],
    [-68, 77, 28],
    [-45, 76, 48],
  ]
  p.poly(
    [
      [start, seatY + 17],
      [start + 6, seatY + 31],
      [start - 42, seatY + 59],
      [start - 95, p.height],
      [end, p.height],
      [end, seatY + 18],
    ],
    ink,
  )
  for (const [x, y, s] of layers) stone(p, start + x, seatY + y, s, rng, stones)
  for (let k = 0; k < 55; k++) {
    const x = round(start - 2 + (end - start) * rng())
    const y = (land[x] || seatY) + rng() * 6
    if (x < origin + 18 && x > origin - 18) continue
    stone(p, x, y, 3 + rng() ** 2 * 15, rng, [ink, deep, mid, edge, light])
  }
  p.poly(
    [
      [start - 11, seatY + 4],
      [start - 6, seatY],
      [start, seatY],
      [origin + 37, seatY],
      [origin + 27, seatY + 5],
      [origin - 5, seatY + 7],
    ],
    mid,
  )
  p.stroke(
    [
      [start - 11, seatY + 4],
      [start - 6, seatY],
      [start + 15, seatY],
      [origin + 5, seatY + 1],
    ],
    gold,
  )
  p.rect(start + 5, seatY + 2, 22, 1, light)
  p.rect(start + 2, seatY + 4, 12, 1, edge)

  const blades: Blade[] = []
  const petalColors = night ? ['#52baff', '#aaeefe', '#747cfa'] : ['#ffaa58', '#ff7b42', '#ff6094']
  function grass(x: number, y: number, size: number, lit: number, probability: number) {
    const shade = lit > 0.84 ? light : foliage[floor(clamp(lit, 0, 0.99) * 4)]
    const dir = rng() > 0.6 ? 1 : -1
    p.line(x, y, x + dir * size * 0.36, y - size * 0.72, lit > 0.2 ? mid : ink)
    p.line(x - 1, y, x - 1 + dir * (size * 0.31 + 2), y - size * 0.47, lit > 0.12 ? mid : deep)
    if (rng() < 0.47 || rng() < probability) {
      const flower = rng() < probability ? petalColors[floor(rng() * 3)] : ''
      blades.push({ x, y, size, dir, shade, flower, phase: rng() * 6 })
    } else {
      p.line(x, y, x + dir * size * 0.32, y - size, shade)
    }
  }
  for (let x = start - 5; x < end; x++) {
    if (x > start - 1 && x < origin + 18) continue
    const y = (land[x] || seatY) + 2
    const d = clamp((x - origin - 21) / max(55, w - seatX))
    grass(x, y, 1 + rng() ** 2 * (7 + 15 * d), rng() ** 1.1, 0.082)
    grass(x, y + 3, 1 + rng() ** 2 * 8, rng() * 0.6, 0.04)
    if (rng() > 0.3) p.rect(x, y + 1, rng() * 5, 1, rng() > 0.22 ? edge : light)
  }
  for (const [ax, ay, count] of [
    [-31, 43, 16],
    [-55, 64, 28],
    [-96, 80, 20],
    [18, 56, 28],
    [58, 22, 38],
    [92, 18, 51],
    [122, 23, 58],
  ]) {
    for (let i = 0; i < count; i++) {
      grass(start + ax + rng() * count, seatY + ay + rng() * 9, 1 + rng() ** 2 * 11, rng() * 0.47, 0.09)
    }
  }
  // Foreground silhouette on the bottom edge.
  for (let x = 0; x < p.width; x++) {
    const k = clamp((abs(x - p.width * 0.5) / w - 0.12) * 2.5)
    const height = pad + round(k * (30 + 12 * cos(x * 0.071) + 3 * sin(x * 0.34) + rng() * 3))
    if (height > pad) {
      p.rect(x, p.height - height, 1, height, ink)
      if (rng() > 0.66) grass(x, p.height - height + 3, 1 + rng() * 10, rng() * 0.35, 0.14)
    }
  }
  const shade = p.gradient(h * 0.8, h + pad, [
    [0, ink + '00'],
    [0.66, ink + '82'],
    [1, ink],
  ])
  p.ctx.globalCompositeOperation = 'source-atop'
  p.rect(0, h * 0.8, p.width, h * 0.2 + pad, shade)
  p.ctx.globalCompositeOperation = 'source-over'

  return function render(canvas: Pixel, time: number, dx: number, dy: number) {
    const x0 = -pad + round(dx),
      y0 = round(dy)
    canvas.paste(p, x0, y0)
    for (const b of blades) {
      const x = x0 + b.x,
        y = y0 + b.y
      if (x > w + 5 || x < -5 || y > h + 24) continue
      const wind = sin(time * 2.43 - b.x * 0.1 + b.phase * 0.3) * 0.14 + 0.12 * sin(time * 4 - b.x * 0.063)
      const top = round(y - b.size),
        tip = round(x + (wind + b.dir * 0.34) * b.size)
      canvas.line(x, y, tip, top, b.shade)
      if (b.flower) {
        canvas.rect(tip - 1, top, 3, 1, b.flower)
        canvas.rect(tip, top - 1, 1, 2, b.flower)
        canvas.dot(tip, top, gold)
      }
    }
    if (portrait > 0.5) canvas.rect(0, h - 1, w, 1, ink)
  }
}
