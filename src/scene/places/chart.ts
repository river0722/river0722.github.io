import { progressive } from '../../idle'
import { navigation } from '../../content/profile'
import { Pixel, cos, sin, random, round, abs, floor, type Point } from '../pixel'
import { pine, profile } from '../ridges'
import { prepareTraveler } from '../traveler'
import { layout } from '../layout'
import type { Anchor } from '../../content/profile'
import { locationFor } from './atlas'
import { landmark } from './landmark'

// The trail and the actual HTML links share these coordinates. Fold the
// itinerary into a switchback when there is not room for six stops in a row.
export const trail: Point[] = [
  [10, 62],
  [26, 33],
  [42, 62],
  [58, 33],
  [74, 62],
  [90, 33],
]
export const switchback: Point[] = [
  [24, 16],
  [75, 16],
  [75, 49],
  [24, 49],
  [24, 82],
  [75, 82],
]

function summit(p: Pixel, x: number, y: number, k: number, night: boolean) {
  const low = night ? '#263b62' : '#533665'
  const shadow = night ? '#132447' : '#291c47'
  const edge = night ? '#5081ac' : '#906088'
  const snow = night ? '#a8d3ff' : '#ffc5ad'
  p.poly(
    [
      [x - k - 2, y],
      [x, y - k - 2],
      [x + k + 3, y],
    ],
    shadow,
  )
  p.poly(
    [
      [x - k + 1, y],
      [x, y - k],
      [x + 2, y - 7],
      [x - 6, y - 2],
    ],
    low,
  )
  p.poly(
    [
      [x - k, y],
      [x, y - k],
      [x - 2, y - k * 0.56],
      [x - 6, y - k * 0.36],
    ],
    edge,
  )
  const peak = y - k
  p.poly(
    [
      [x - 6, peak + 6],
      [x, peak],
      [x + 6, peak + 6],
      [x + 2, peak + 4],
      [x + 1, peak + 7],
      [x - 2, peak + 4],
    ],
    snow,
  )
  p.line(x - 3, peak + 6, x - 8, peak + 10, low)
}

function* chartLayers(w: number, h: number, narrow: boolean, night: boolean) {
  const points = narrow ? switchback : trail
  const rng = random(760)
  const p = new Pixel(w, h)
  const pineSkin = night ? '#183556' : '#322451'
  const tree = night ? '#31587b' : '#684277'
  const edge = night ? '#4888a4' : '#c0798d'
  const water = night ? '#19487b' : '#325484'
  const light = night ? '#6fd6eb' : '#71dae2'
  const grass = night ? '#214261' : '#51406d'
  p.rect(0, 0, w, h, grass)
  // Strata of exposed rock and pine woods follow the bends, from the hills
  // to the warm lights at the shoreline.
  const n = narrow ? h : w,
    m = narrow ? w : h
  const center = (u: number) => m * (0.5 + sin(u * 10.8 + 0.63) * 0.105 + cos(u * 15.4 + 1) * 0.047)
  const river = profile(
    Array.from({ length: 22 }, (_, i) => [(n * i) / 21, center(i / 21)]),
    n,
    rng,
    0.8,
  )
  const half = (a: number) => m * (0.069 + sin((a / n) * 18 - 0.87) * 0.036)
  const rect = (a: number, b: number, len: number, depth: number, col: string) =>
    narrow ? p.rect(b, a, depth, len, col) : p.rect(a, b, len, depth, col)
  const location = (x: number, y: number) => (narrow ? abs(x - river[y]) : abs(y - river[x]))
  for (let i = 0; i < w * h * 0.012; i++) {
    const x = rng() * w,
      y = rng() * h
    p.oval(x, y, 5 + rng() * 14, rng() * 6, rng() > 0.5 ? pineSkin : tree)
  }
  yield
  for (let i = 0; i < w * h * 0.02; i++) {
    const a = floor(rng() * w),
      b = floor(rng() * h)
    if (location(a, b) > 18) p.rect(a, b, rng() * 3 + 1, 1, rng() < 0.68 ? grass : edge)
  }
  for (let a = 0; a < n; a++) {
    const r = round(half(a)),
      b = round(river[a])
    for (const [extension, color] of [
      [10, pineSkin],
      [7, tree],
      [5, edge],
      [3, pineSkin],
      [1, light],
      [0, water],
    ] as const) {
      const size = r + extension
      rect(a, b - size, 1, 2 * size, color)
    }
    if (rng() > 0.46) {
      const y = b + (rng() - 0.5) * r * 1.65
      rect(a, y, rng() * 4 + 1, 1, rng() > 0.78 ? light : '#4080ae')
    }
  }
  yield
  for (let y = 0; y < h + 3; y += 3) {
    if (y % 60 === 0) yield
    for (let x = round(rng() * 3); x < w; x += 3) {
      const d = location(x, Math.min(y, h - 1))
      if (d < half(narrow ? y : x) + 12) continue
      if (y < 10 && rng() < 0.2) summit(p, x, y + 7, 11 + rng() * 20, night)
      else if (rng() < (y < 13 || y > h - 13 ? 0.61 : 0.14))
        pine(p, x, y, 4 + rng() ** 2 * 16, rng, pineSkin, tree)
    }
  }
  p.rect(
    0,
    0,
    w,
    h,
    p.gradient(0, h, [
      [0, '#0a082668'],
      [0.27, '#1108281c'],
      [0.73, '#0e052844'],
      [1, '#0d09239a'],
    ]),
  )
  const track: Point[] = []
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1],
      [x1, y1] = points[i]
    const dx = (x1 - x0) * w * 0.01,
      dy = (y1 - y0) * h * 0.01
    const pieces = round(Math.sqrt(dx * dx + dy * dy) / 5)
    for (let j = 0; j < pieces; j++) {
      const u = j / pieces
      const x = x0 * w * 0.01 + u * dx + (dx === 0 ? sin(u * 4) * 15 : 0)
      const y = y0 * h * 0.01 + u * dy + (dx === 0 ? 0 : sin(u * 4.5) * 8)
      track.push([x / w, y / h])
      p.rect(x, y + 1, 2, 2, pineSkin)
      p.rect(x, y, 2, 2, '#ffce77')
    }
  }
  for (const [x, y] of points) {
    p.glow(x * w * 0.01, y * h * 0.01, 26, night ? '#77dad8' : '#ffb774', 0.48)
    p.oval(x * w * 0.01, y * h * 0.01, 17, 4, pineSkin)
    p.oval(x * w * 0.01, y * h * 0.01 - 2, 16, 3, tree)
  }
  return { picture: p, track }
}

const charts = new Map<string, ReturnType<typeof makeChart>>()
function makeChart(w: number, h: number, narrow: boolean, night: boolean) {
  return progressive(chartLayers(w, h, narrow, night))
}

// Three bounded layouts. A resize only changes the screen projection of the
// path, so moving the edge of a window does not replant thousands of trees.
function chartFor(width: number, night: boolean) {
  const [w, h] = width < 450 ? [184, 244] : width < 780 ? [288, 276] : [424, 138]
  const key = w + ':' + night
  const layer = charts.get(key) ?? makeChart(w, h, width < 780, night)
  charts.set(key, layer)
  return layer
}
export function paintChart(canvas: HTMLCanvasElement, width: number, height: number, night: boolean) {
  const { picture, track } = chartFor(width, night).finish()
  if (canvas.width !== picture.width || canvas.dataset.night !== String(night)) {
    const view = new Pixel(picture.width, picture.height, canvas)
    view.paste(picture)
    canvas.dataset.night = String(night)
  }
  return track.map(([x, y]) => ({
    transform: 'translate3d(' + round(x * width) + 'px,' + round(y * height) + 'px,0)',
  }))
}

export function chartPrep(width: number, night: boolean) {
  const fraction = width <= 760 ? 0.88 : width <= 1100 ? 0.84 : 0.81
  const layer = chartFor(width * fraction, night)
  let i = 0
  return () => {
    if (!layer.advance()) return false
    if (i < navigation.length) miniature(navigation[i++].id, night)
    return i === navigation.length
  }
}

const tiles = new Map<string, Pixel>()
function miniature(id: Anchor, night: boolean) {
  const key = id + night
  let strip = tiles.get(key)
  if (!strip) {
    const local = new Pixel(192, 146)
    const place = locationFor(id, night, 192, 150)
    const l = { ...place, compact: true, w: 192, h: 146, x: 94, y: 106, horizon: 98 }
    let src: [number, number, number, number]
    if (id === 'home') {
      const person = prepareTraveler({ ...layout(192, 146, night), seatX: 87, seatY: 76 })
      local.glow(80, 63, 46, '#ffd48f', 0.47)
      person(local, 0.8, 0, 0, 0, 0)
      src = [48, 26, 99, 74]
    } else {
      const live = landmark(local, l)
      live(local, 0)
      src = id === 'contact' ? [63, 4, 77, 107] : id === 'projects' ? [25, 20, 128, 75] : [24, 19, 143, 94]
    }
    strip = new Pixel(src[2], src[3])
    strip.ctx.drawImage(local.canvas, ...src, 0, 0, src[2], src[3])
    tiles.set(key, strip)
  }
  return strip
}

export function marker(canvas: HTMLCanvasElement, id: Anchor, night: boolean) {
  const strip = miniature(id, night)
  const p = new Pixel(strip.width, strip.height, canvas)
  p.paste(strip)
}
