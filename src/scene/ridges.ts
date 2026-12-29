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
  type Point,
  type Random,
} from './pixel'
import type { Layout } from './layout'

// Height above the shore at each control point. A midpoint pass roughens the peaks.
const ranges: Point[][] = [
  [
    [-0.1, 0.14],
    [0.07, 0.17],
    [0.25, 0.12],
    [0.33, 0.132],
    [0.39, 0.086],
    [0.452, 0.155],
    [0.527, 0.061],
    [0.559, 0.097],
    [0.59, 0.068],
    [0.618, 0.085],
    [0.677, 0.035],
    [0.717, 0.047],
    [0.785, 0.102],
    [0.823, 0.066],
    [0.9, 0.175],
    [1.1, 0.137],
  ],
  [
    [-0.1, 0.27],
    [0.074, 0.136],
    [0.174, 0.156],
    [0.32, 0.076],
    [0.395, 0.12],
    [0.419, 0.107],
    [0.486, 0.186],
    [0.515, 0.14],
    [0.532, 0.15],
    [0.575, 0.083],
    [0.612, 0.05],
    [0.644, 0.022],
    [0.701, 0.012],
    [0.77, 0.046],
    [0.832, 0.122],
    [0.861, 0.095],
    [0.933, 0.189],
    [0.959, 0.171],
    [1.1, 0.23],
  ],
  [
    [-0.1, 0.25],
    [0.029, 0.177],
    [0.078, 0.135],
    [0.148, 0.18],
    [0.197, 0.134],
    [0.237, 0.15],
    [0.31, 0.085],
    [0.393, 0.053],
    [0.44, 0.083],
    [0.483, 0.065],
    [0.533, 0.04],
    [0.588, 0.012],
    [0.635, 0],
    [0.754, 0],
    [0.798, 0.07],
    [0.84, 0.083],
    [0.896, 0.135],
    [0.965, 0.1],
    [1.1, 0.24],
  ],
  [
    [-0.1, 0.21],
    [0.055, 0.171],
    [0.17, 0.082],
    [0.214, 0.067],
    [0.29, 0.082],
    [0.356, 0.044],
    [0.428, 0.028],
    [0.506, 0],
    [0.821, 0],
    [0.891, 0.079],
    [1.1, 0.17],
  ],
]

export function profile(pts: Point[], width: number, rng: Random, roughness: number) {
  const result = new Float32Array(width)
  result.fill(pts[0][1], 0, clamp(round(pts[0][0]), 0, width))
  result.fill(pts[pts.length - 1][1], clamp(round(pts[pts.length - 1][0]), 0, width))
  const subdivide = (a: number, b: number, ya: number, yb: number) => {
    if (b < 0 || a >= width) return
    if (b - a <= 1) {
      if (a >= 0) result[a] = ya
      if (b < width) result[b] = yb
      return
    }
    const mid = (a + b) >> 1
    const offset = roughness * (b - a) ** 0.72 * (rng() - 0.5)
    const y = lerp(ya, yb, (mid - a) / (b - a)) + offset
    subdivide(a, mid, ya, y)
    subdivide(mid, b, y, yb)
  }
  for (let i = 1; i < pts.length; i++) {
    subdivide(round(pts[i - 1][0]), round(pts[i][0]), pts[i - 1][1], pts[i][1])
  }
  return result
}

export function pine(
  p: Pixel,
  x: number,
  y: number,
  size: number,
  rng: Random,
  color: string,
  accent?: string,
  dir = 1,
) {
  const height = round(size)
  if (height < 3) {
    p.rect(x, y - height, 1, height + 1, color)
    return
  }
  const trunk = floor(size / 57)
  const width = max(1, (0.133 + rng() * 0.115) * size)
  const top = y - height
  p.poly(
    [
      [x, top],
      [x + trunk + 1, y],
      [x - trunk, y],
    ],
    color,
  )
  p.rect(x, top, 1, height, color)
  const step = max(1, height * 0.051)
  for (let d = 1; d < height * 0.85; d += step * (0.56 + rng() * 0.64)) {
    const half = (0.65 + rng() * 0.48) * width * (d / height) ** 0.83
    for (let side = -1; side <= 1; side += 2) {
      const reach = max(1, half * (0.72 + rng() * 0.47))
      const length = max(1, reach ** 0.76 * 1.14)
      const start = top + d + step * rng() * 0.62
      const tip = rng() * 0.36
      for (let xx = 0; xx <= reach; xx++) {
        const t = xx / reach,
          at = x + side * xx
        const yy = start + (t * (1.52 - tip) - t * t * 0.42) * length
        const tuft = (1 - t) ** 0.58 * (length * 0.8 + step * 1.24) + rng() * length * 0.31 + 1
        const sprig = rng() * (1.42 + length * 0.24) * t
        p.rect(at, yy - sprig, 1, tuft + sprig, color)
        if (accent && side === dir && rng() < 0.22 + t * 0.64 && t > 0.44) {
          p.rect(at, yy - sprig, 1, 1 + rng() * (1 - t) * 1.4, accent)
        }
        if (reach > 5 && rng() > 0.54) p.rect(at, yy + tuft - 0.8, 1, rng() * length * 0.28 + 0.6, color)
      }
    }
  }
}

function mountain(l: Layout, p: Pixel, level: number, rng: Random) {
  const { w, h, horizon, portrait, sx, night, pad } = l
  const points: Point[] = ranges[level].map(([u, v]) => {
    const shift = u < 0.677 ? u / 0.677 : (1 - u) / 0.323
    const x = (u - 0.263 * portrait * shift) * w
    const y = horizon - (v * (1 - portrait * 0.44) + 0.003 * (level < 2 ? 1 : 0)) * h
    return [x + pad, y]
  })
  const heights = profile(points, p.width, rng, level === 1 ? 0.56 : 0.45)
  const palette = night
    ? [
        ['#4a68a5', '#88bfd9', '#9bdbfa'],
        ['#2f418a', '#699bc8', '#82c6e3'],
        ['#242b72', '#557ab6', '#6eb4cb'],
        ['#191e59', '#344786', '#84a5d2'],
      ]
    : [
        ['#b95b95', '#ffb68a', '#ffcd93'],
        ['#713f89', '#eb888c', '#ffbc87'],
        ['#50327d', '#b05c94', '#f78f88'],
        ['#312568', '#7a478c', '#fc928f'],
      ]
  const [shadow, mist, light] = palette[level]
  const colorAt = (x: number) => mix(shadow, mist, clamp(1 - abs(x - sx - pad) / (w * 0.39)) ** 1.4 * 0.89)
  const topAt = (x: number) => round(heights[clamp(x, 0, p.width - 1)])
  for (let x = 0; x < p.width; x++) {
    const y = topAt(x)
    if (y >= horizon) continue
    const col = colorAt(x)
    p.rect(x, y, 1, horizon - y + 1, col)
    if (level >= 2 && rng() > 0.24) {
      pine(p, x, y + 1, min(horizon - y, (level === 3 ? 6 : 3) * rng()), rng, col)
    }
  }
  if (level < 2) {
    // Narrow facets only on slopes facing the sun.
    const at = sx + pad
    for (let x = 2; x < p.width - 2; x++) {
      const y = topAt(x)
      const side = x < at ? 1 : -1
      const slope = min(5, topAt(x + 2 * side) - y)
      if (slope < 1 || y > horizon - 5) continue
      const length = min(horizon - y, slope * (rng() * 6 + 2) * (1 - portrait * 0.38))
      const intensity = clamp(0.22 + 0.53 * (1 - (abs(x - at) / w) * 2) + rng() * 0.22)
      const tint = mix(colorAt(x), light, intensity * (level === 1 ? 0.61 : 0.44))
      const offset = (rng() + 0.12) * length * 0.83
      let drift = 0
      for (let yy = 0; yy < length; yy++) {
        const k = yy / length
        drift += rng() - 0.5
        const xx = round(x - side * (k * offset + drift))
        if (topAt(xx) <= y + yy && rng() > k * 0.62)
          p.rect(xx, y + yy, side * (0.5 + (1 - k) * slope), 1, tint)
      }
      p.rect(x, y, 1, 1, mix(tint, light, 0.5))
    }
  }
  p.rect(
    0,
    horizon - 26,
    p.width,
    26,
    p.gradient(horizon - 26, horizon, [
      [0, mist + '00'],
      [1, mist + (level < 2 ? '9a' : '73')],
    ]),
  )
}

export function* prepareRidges(l: Layout) {
  const { w, h, horizon, pad, night, sx } = l
  const layer = new Pixel(w + 2 * pad, h)
  const rng = random(88441)
  layer.ctx.save()
  layer.ctx.beginPath()
  layer.ctx.rect(0, 0, layer.width, horizon)
  layer.ctx.clip()
  for (let i = 0; i < 4; i++) {
    mountain(l, layer, i, rng)
    yield
    if (i < 3) {
      for (let j = 0; j < 16; j++) {
        const x = rng() * layer.width
        const y = horizon - rng() ** 1.6 * 14
        const len = rng() * h * 0.26
        layer.rect(x, y, len, 1, night ? '#a0dfff23' : '#ffbbb530')
      }
    }
  }
  layer.glow(sx + pad, horizon + 2, h * 0.3, night ? '#69ddff' : '#ffbb69', night ? 0.23 : 0.46, 0.6)
  layer.ctx.restore()
  return layer
}
