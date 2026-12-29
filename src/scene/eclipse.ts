import { smooth, clamp, sin, cos, round } from './pixel'

/** A moving shoreline between the two skies. Use scan lines so even the edge
 * follows the pixel grid of the illustration. */
export function eclipse(
  canvas: HTMLCanvasElement,
  previous: HTMLCanvasElement,
  progress: number,
  night: boolean,
) {
  const { width: w, height: h } = canvas
  const c = canvas.getContext('2d')!
  const x0 = w * 0.911
  const y0 = h * 0.06
  const t = 1 - (1 - progress) ** 2.12
  const radius = t * (Math.hypot(x0, h - y0) + 12)
  const shine = night ? '#9bfaff' : '#ffe599'
  const profile = (theta: number) =>
    radius +
    (3.2 * sin(theta * 9 - progress * 15) + 1.7 * cos(theta * 21 + progress * 9)) * sin(progress * Math.PI)
  c.save()
  c.beginPath()
  for (let y = 0; y < h; y++) {
    const v = y - y0
    const u = Math.sqrt(Math.max(0, radius * radius - v * v))
    const a = Math.atan2(v, -u)
    const b = Math.atan2(v, u)
    const left = profile(a)
    const right = profile(b)
    if (Math.abs(v) >= left) {
      c.rect(0, y, w, 1)
    } else {
      const lx = round(x0 - Math.sqrt(left * left - v * v))
      const rx = round(x0 + Math.sqrt(Math.max(0, right * right - v * v)))
      if (lx > 0) c.rect(0, y, lx, 1)
      if (rx < w) c.rect(rx, y, w - rx, 1)
    }
  }
  c.clip()
  c.drawImage(previous, 0, 0)
  c.restore()
  const fade = smooth(clamp((1 - progress) * 2.7)) * smooth(clamp(progress * 9))
  const glow = c.createRadialGradient(x0, y0, Math.max(0, radius - 19), x0, y0, radius + 19)
  glow.addColorStop(0, shine + '00')
  glow.addColorStop(0.45, shine + '70')
  glow.addColorStop(0.51, '#fffbd6d9')
  glow.addColorStop(0.6, shine + '66')
  glow.addColorStop(1, shine + '00')
  c.globalAlpha = fade * 0.82
  c.fillStyle = glow
  c.fillRect(0, 0, w, h)
  // Draw a wake of irregular shards; no new canvases per animation frame.
  for (let i = 0; i < 120; i++) {
    const th = (i * 1.763) % 6.283
    const wake = (i * 7.234 + progress * 43) % 42
    const r = profile(th) + 4 - wake
    const x = x0 + r * cos(th),
      y = y0 + r * sin(th)
    if (x < 0 || x > w || y < 0 || y > h) continue
    c.globalAlpha = fade * (1 - wake / 47)
    c.fillStyle = i % 3 ? shine : '#fff'
    const size = i % 5 === 0 ? 2 : 1
    c.fillRect(round(x) - size, round(y), 1 + size * 2, 1)
    c.fillRect(round(x), round(y) - size, 1, 1 + size * 2)
  }
  c.globalAlpha = 1
}
