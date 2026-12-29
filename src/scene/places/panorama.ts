import { duringIdle, progressive } from '../../idle'
import { Pixel, clamp, cos, mod, random, round, sin, sparkle } from '../pixel'
import { prepareCover } from '../covers'
import { prepareStudio } from '../studio'
import type { Weather } from '../weather'
import { locationFor, type Land } from './atlas'
import { distance, foreslope } from './backdrop'
import { landmark } from './landmark'
import { chartPrep } from './chart'

function reflections(l: Land, objects: Pixel) {
  const { w, h, horizon, place } = l
  if (!['railway', 'bookshop', 'arch', 'cablecar', 'lighthouse', 'falls'].includes(place)) return
  const y = horizon + (place === 'bookshop' ? 17 : place === 'lighthouse' ? 20 : 10)
  const rnd = random(13 + l.seed)
  const mirror = new Pixel(w, h)
  mirror.paste(objects)
  objects.ctx.save()
  objects.ctx.globalCompositeOperation = 'destination-over'
  for (let i = 0; i < h - y; i++) {
    objects.ctx.globalAlpha = 0.56 * (1 - i / (h - y))
    objects.ctx.drawImage(
      mirror.canvas,
      0,
      y - i * 2,
      w,
      1,
      round((rnd() - 0.5) * (3 + i * 0.36)),
      y + i,
      w,
      1,
    )
  }
  objects.ctx.restore()
}

function air(l: Land) {
  const { w, h, light, night, place, horizon } = l
  const rand = random(908 + l.seed)
  const flecks = Array.from({ length: round(w * 0.31) }, () => ({
    x: rand() * w,
    y: rand() * h,
    s: rand(),
    phase: rand() * 14,
  }))
  const shine = new Pixel(13, 13)
  const hue = night ? '#9afaff' : '#ffd16d'
  shine.glow(6, 6, 6, hue, 0.48)
  shine.dot(6, 6, '#fffdd8')
  return (p: Pixel, t: number, weather: Weather) => {
    const c = p.ctx
    const winter = place === 'cablecar' || weather === 'snow'
    const rain = !winter && weather === 'rain'
    const times = rain ? 1.34 : 1
    for (let j = 0; j < flecks.length; j++) {
      const f = flecks[j]
      if (j % 8 === 1) {
        c.globalAlpha = clamp(0.48 + sin(t * 1.6 + f.phase) * 0.56)
        sparkle(p, f.x, f.y * (horizon / h) * 0.77, 1 + f.s, light)
      }
      if (winter || rain) {
        const speed = (0.32 + f.s * 0.79) * times
        const x = mod(f.x - t * speed * (rain ? 21 : 4) + sin(t + f.phase) * (rain ? 0 : 2), w)
        const y = mod(f.y + t * speed * (rain ? 104 : 17), h)
        c.globalAlpha = 0.22 + f.s * 0.58
        if (rain) {
          p.rect(x, y, 1, 3, '#a7c9ff')
          p.rect(x - 1, y + 3, 1, 2, '#a7c9ff')
        } else {
          if (f.s > 0.84) p.paste(shine, x - 6, y - 6)
          p.rect(x, y, f.s > 0.84 ? 2 : 1, 1, '#eefaff')
        }
      } else if (j % 6 === 0) {
        const x = mod(f.x + t * 1.9 + cos(f.phase + t * 0.77) * 7, w)
        const y = horizon - 15 + f.s * 47 + sin(f.phase + t * 0.85) * 6
        c.globalAlpha = clamp(0.44 + 0.52 * sin(t * 1.71 + f.phase))
        p.paste(shine, x - 6, y - 6)
      }
    }
    c.globalAlpha = 1
  }
}

function* layers(l: Land) {
  const far = yield* distance(l)
  yield
  const { w, h, horizon, place } = l
  const objects = new Pixel(w, h)
  const detail = landmark(objects, l)
  reflections(l, objects)
  yield
  const near = yield* foreslope(l)
  const weatherFx = air(l)
  const rng = random(l.seed + 110)
  const ripples = Array.from({ length: round(w * 0.18) }, () => ({
    x: round(rng() * w),
    y: horizon + round(rng() ** 1.4 * (h - horizon - 2)),
    k: 1 + round(rng() * 13),
    v: rng() * 5,
  }))
  // Render exclusively to the supplied surface. A cached plan is immutable
  // terrain, with no references to mounted pages or active animation clocks.
  return (p: Pixel, t: number, dx: number, dy: number, weather: Weather) => {
    p.paste(far)
    if (l.place === 'observatory' || l.place === 'radio') {
      const light = sin(t * 0.68) * 0.12 + 0.29
      p.glow(l.sun, horizon - 23, 71, '#7dffe2', light, 0.78)
    }
    for (const r of ripples) {
      const x = round(cos(t * r.v * 0.48 + r.x) * 2)
      p.ctx.drawImage(far.canvas, r.x, r.y, r.k, 1, r.x + x, r.y, r.k, 1)
    }
    p.ctx.save()
    p.ctx.translate(round(dx * 0.52), round(dy * 0.5))
    p.paste(objects)
    detail(p, t)
    p.ctx.restore()
    p.paste(near, dx, dy)
    weatherFx(p, t, weather)
    if (place === 'lighthouse') p.glow(l.sun, l.horizon - 30, 35, l.light, 0.09 + 0.08 * sin(t))
  }
}

const cache = new Map<string, ReturnType<typeof plan>>()
function plan(l: Land) {
  const steps = progressive(layers(l))
  return { l, ...steps }
}
export function panorama(id: string, night: boolean, width: number, height: number) {
  const l = locationFor(id, night, round(width), round(height))
  const key = [id, night, l.w, l.h].join(':')
  let item = cache.get(key)
  if (item) cache.delete(key)
  else item = plan(l)
  cache.set(key, item)
  // At 540 × 164 three RGBA planes cost just over 1 MiB per place.
  if (cache.size > 6) cache.delete(cache.keys().next().value!)
  return item
}

// Same height as the visible header, before a destination's DOM exists.
export function vistaHeight(id: string, w: number, h: number) {
  if (id === 'contact') return w <= 650 && h <= 730 ? 700 : Math.max(600, h)
  if (w <= 760) return 36 + clamp(w * 0.706, 246, 326)
  if (h <= 540) return 252
  if (w > 900 && id.startsWith('projects/')) return clamp(Math.min(w * 0.42, h * 0.73), 520, 665)
  return clamp(Math.min(w * 0.306, h * 0.47), 320, 504)
}

export function warmPanorama(id: string, night: boolean) {
  if (id === 'home') return () => {}
  const w = document.documentElement.clientWidth
  const next = panorama(id, night, w, vistaHeight(id, w, innerHeight))
  const chart = id === 'map' ? chartPrep(w, night) : null
  const art =
    id === 'projects'
      ? [() => prepareCover('pmac'), () => prepareCover('esp32'), () => prepareCover('journal')]
      : id === 'about'
        ? [() => prepareStudio(night)]
        : []
  return duringIdle(() => {
    if (!next.advance()) return false
    if (chart) return chart()
    art.shift()?.()
    return !art.length
  }, true)
}

// On the home screen the only destinations are the five main stops and
// the map. Prepare them one at a time within the same six-place cache.
// A pointer or keypress can promote any of these plans without starting over.
export function prepareStops(night: boolean) {
  const w = document.documentElement.clientWidth,
    h = innerHeight
  const ids = ['projects', 'map', 'blog', 'lab', 'contact', 'about']
  let i = 0
  let active: ReturnType<typeof panorama> | undefined
  return duringIdle(() => {
    if (!active) active = panorama(ids[i], night, w, vistaHeight(ids[i], w, h))
    if (active.advance()) {
      i++
      active = undefined
    }
    return i === ids.length
  })
}
