// All positions in the valley use the same integer grid. No anti-aliased paths.
export type Point = [number, number]
export type Brush = string | CanvasGradient
export type Random = () => number
export const { round, sin, cos, abs, PI, floor, sqrt, min, max } = Math
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mod = (value: number, limit: number) => ((value % limit) + limit) % limit
export const smooth = (n: number) => n * n * (3 - 2 * n)

export function random(seed: number): Random {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}

export function mix(a: string, b: string, t: number) {
  const u = parseInt(a.substring(1), 16)
  const v = parseInt(b.substring(1), 16)
  const k = clamp(t)
  const c = (s: number) => round(lerp((u >> s) & 255, (v >> s) & 255, k))
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1)
}

export class Pixel {
  readonly canvas: HTMLCanvasElement
  readonly ctx: CanvasRenderingContext2D
  readonly width: number
  readonly height: number

  constructor(w: number, h: number, canvas = document.createElement('canvas')) {
    this.canvas = canvas
    this.width = canvas.width = w
    this.height = canvas.height = h
    this.ctx = canvas.getContext('2d')!
    this.ctx.imageSmoothingEnabled = false
  }

  rect(x: number, y: number, w: number, h: number, color: Brush) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(round(x), round(y), round(w), round(h))
  }

  dot(x: number, y: number, color: Brush) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(round(x), round(y), 1, 1)
  }

  line(x0: number, y0: number, x1: number, y1: number, color: Brush, weight = 1) {
    const n = max(abs(round(x1) - round(x0)), abs(round(y1) - round(y0)), 1)
    this.ctx.fillStyle = color
    for (let i = 0; i <= n; i++) {
      this.ctx.fillRect(round(lerp(x0, x1, i / n)), round(lerp(y0, y1, i / n)), weight, weight)
    }
  }

  stroke(points: Point[], color: Brush, weight = 1) {
    for (let i = 1; i < points.length; i++) {
      this.line(...points[i - 1], ...points[i], color, weight)
    }
  }

  poly(points: Point[], color: Brush) {
    const ys = points.map((p) => p[1])
    const top = max(0, Math.ceil(min(...ys)))
    const bottom = min(this.height, Math.ceil(max(...ys)))
    const spans: number[] = []
    this.ctx.fillStyle = color
    for (let y = top; y < bottom; y++) {
      spans.length = 0
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length]
        if (a[1] <= y === b[1] <= y) continue
        spans.push(round(lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))))
      }
      spans.sort((a, b) => a - b)
      for (let i = 0; i < spans.length; i += 2) {
        this.ctx.fillRect(spans[i], y, spans[i + 1] - spans[i], 1)
      }
    }
  }

  oval(x: number, y: number, rx: number, ry: number, color: Brush) {
    this.ctx.fillStyle = color
    const radius = round(ry)
    for (let i = -radius; i <= radius; i++) {
      const dx = round(sqrt(1 - (i / (radius + 0.4)) ** 2) * rx)
      this.ctx.fillRect(round(x) - dx, round(y) + i, dx * 2 + 1, 1)
    }
  }

  gradient(y0: number, y1: number, stops: [number, string][]) {
    const g = this.ctx.createLinearGradient(0, y0, 0, y1)
    for (const [t, c] of stops) g.addColorStop(t, c)
    return g
  }

  glow(x: number, y: number, radius: number, color: string, alpha = 1, ratio = 1) {
    const c = this.ctx
    c.save()
    c.translate(x, y)
    c.scale(1, ratio)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
    g.addColorStop(0, color)
    g.addColorStop(0.42, color + '86')
    g.addColorStop(1, color + '00')
    c.globalAlpha *= alpha
    c.fillStyle = g
    c.fillRect(-radius, -radius, radius * 2, radius * 2)
    c.restore()
  }

  paste(layer: Pixel, x = 0, y = 0) {
    this.ctx.drawImage(layer.canvas, round(x), round(y))
  }
}

export function sparkle(p: Pixel, x: number, y: number, r: number, c: string) {
  const s = round(r)
  const w = round(s * 0.72)
  p.rect(x, y - s, 1, s * 2 + 1, c)
  p.rect(x - w, y, w * 2 + 1, 1, c)
  if (s >= 3) p.rect(x - 1, y - 1, 3, 3, c)
  if (s >= 5) {
    p.rect(x - 1, y - 2, 3, 5, c)
    p.rect(x - 2, y - 1, 5, 3, c)
  }
}
