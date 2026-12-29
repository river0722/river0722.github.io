import { duringIdle, progressive } from '../idle'
import { Pixel, sin, round, clamp, random, sparkle } from './pixel'
import { pine } from './ridges'
import { locationFor } from './places/atlas'
import { distance } from './places/backdrop'
import { lantern } from './places/village'

// The pass between two places. Render it once, in short idle slices. During
// travel the browser moves four textures without a per-frame JS painting loop.
function* backdrop(id: string, night: boolean, w: number, h: number) {
  const l = locationFor(id, night, w, h)
  const view = yield* distance({ ...l, w: round(w * 1.3), h, horizon: 134, sun: round(w * 0.69) })
  const rng = random(l.seed)
  for (let i = 0; i < 98; i++) {
    const x = w * 0.69 + (rng() - 0.5) * 42,
      y = 135 + rng() * 52
    view.ctx.globalAlpha = rng() * 0.82
    view.rect(x, y, rng() * 6 + 1, 1, l.light)
  }
  view.ctx.globalAlpha = 1
  return view
}

function* pass(canvas: HTMLCanvasElement[], night: boolean, w: number, h: number) {
  const sky = yield* backdrop('projects', night, w, h)
  const view = new Pixel(sky.width, h, canvas[0])
  view.paste(sky)
  const ink = night ? '#090f2b' : '#120e2b'
  const rim = night ? '#515fa1' : '#9e5276'
  const hue = night ? '#95fdff' : '#ffdc7d'
  const rng = random(1998)
  yield
  const bank = new Pixel(round(w * 1.72), h, canvas[1])
  const shade = night ? '#16214c' : '#31204c'
  for (let x = 0; x < bank.width; x++) {
    const y = round(176 + sin(x * 0.024 + 2) * 7 + sin(x * 0.056) * 4 + rng() * 3)
    bank.rect(x, y, 1, h - y, shade)
    if (rng() < 0.27) pine(bank, x, y + 5, 5 + rng() ** 3 * 37, rng, shade, rim)
    if (rng() < 0.073) {
      bank.dot(x, y - 1, hue)
      bank.glow(x, y - 1, 5, hue, 0.39)
    }
    if (x % 180 === 0) yield
  }
  // Slightly staggered trees, with a clearing in the middle for the sun.
  const grove = new Pixel(round(w * 2.28), h, canvas[2])
  const main = [0.07, 0.24, 0.6, 0.74, 1.47, 1.6, 1.98, 2.14]
  for (const x of main) {
    const a = x * w
    for (let i = 0; i < 6; i++)
      pine(grove, a + rng() * w * 0.19, 209, 26 + rng() ** 2 * 96, rng, ink, rim, x < 1 ? 1 : -1)
    pine(grove, a, 212, round(132 + rng() * 73), rng, ink, rim, x < 1 ? 1 : -1)
    yield
  }
  for (let x = 0; x < grove.width; x++) {
    const y = round(191 + sin(x * 0.055) * 4 + sin(x * 0.022) * 6 + rng() * 5)
    grove.rect(x, y, 1, h - y, ink)
    if (rng() > 0.57) grove.rect(x, y - rng() * 4, 1, 4, ink)
    if (x % 39 === 0) {
      grove.rect(x, y - 13, 3, 24, ink)
      grove.rect(x, y - 13, 3, 1, rim)
      grove.rect(x, y - 9, 39, 2, ink)
    }
    if (rng() < 0.11) {
      grove.glow(x, y - 6, 6, hue, 0.6)
      grove.dot(x, y - 6, hue)
    }
  }
  for (const at of [0.34, 0.8, 1.53, 1.96]) {
    const a = round(w * at)
    grove.rect(a - 1, 101, 5, h - 101, ink)
    grove.rect(a, 105, 1, 66, rim)
    grove.rect(a - 4, 103, 31, 4, ink)
    grove.rect(a - 4, 103, 31, 1, rim)
    grove.line(a + 2, 123, a + 18, 106, ink, 3)
    grove.rect(a + 21, 106, 1, 13, ink)
    lantern(grove, a + 21, 123, 6)
    grove.glow(a + 21, 123, 25, '#ff9639', 0.49)
  }
  yield
  // A paper courier echoes the profile's contact icon and the lighthouse.
  const trail = new Pixel(136, 44, canvas[3])
  for (let i = 0; i < 112; i++) {
    const y = round(26 + sin(i * 0.052) * 5)
    trail.ctx.globalAlpha = i / 143
    trail.rect(i, y, 1, 1 + i / 93, hue)
    if (i % 4 === 1) trail.rect(i, y + (rng() - 0.5) * 21, 2 + rng() * 6, 1, hue)
    if (i % 17 === 0) sparkle(trail, i, y + (rng() - 0.5) * 22, 2, '#fffad1')
  }
  trail.ctx.globalAlpha = 1
  trail.glow(116, 20, 20, hue, 0.62)
  trail.poly(
    [
      [98, 16],
      [134, 9],
      [121, 34],
      [114, 26],
      [106, 30],
      [107, 22],
    ],
    '#f08b60',
  )
  trail.poly(
    [
      [98, 16],
      [134, 9],
      [108, 23],
    ],
    '#fffbe9',
  )
  trail.poly(
    [
      [108, 22],
      [134, 9],
      [114, 24],
      [106, 30],
    ],
    '#c28ab3',
  )
  trail.poly(
    [
      [112, 24],
      [134, 9],
      [121, 32],
    ],
    '#fff2c9',
  )
  trail.rect(118, 22, 5, 2, '#fc6348')
  trail.rect(119, 24, 3, 2, '#fc6348')
  return { sky, view }
}

const plans = new WeakMap<HTMLElement, { key: string; steps: ReturnType<typeof create> }>()
function region(id: string) {
  if (['lab', 'projects/esp32', 'blog/glass-in-the-sky', 'map', 'resume'].includes(id)) return 'lab'
  if (['blog/falling-snow', 'projects/valley'].includes(id)) return 'blog/falling-snow'
  if (['blog', 'contact', 'lab/stamp', 'blog/esp32-first-frame'].includes(id)) return 'blog'
  return 'projects'
}

function create(el: HTMLElement, night: boolean) {
  const h = 204,
    w = clamp(round((h * innerWidth) / Math.max(1, innerHeight)), 94, 528)
  const first = progressive(pass(Array.from(el.querySelectorAll('canvas')), night, w, h))
  const views = new Map(
    ['lab', 'blog', 'blog/falling-snow'].map((id) => [id, progressive(backdrop(id, night, w, h))]),
  )
  function* scenes() {
    while (!first.advance()) yield
    for (const plan of views.values()) {
      while (!plan.advance()) yield
      yield
    }
  }
  const extras = progressive(scenes())
  let last = ''
  function select(id: string, weather: string) {
    if (!first.advance()) return false
    const { sky, view } = first.finish()
    const selected = region(id)
    const terrain = views.get(selected)
    if (terrain && !terrain.advance()) return false
    const key = selected + weather
    if (last !== key) {
      view.paste(terrain?.finish() ?? sky)
      if (weather === 'snow' || weather === 'rain') {
        const rng = random(346)
        for (let i = 0; i < view.width * 0.7; i++) {
          const x = round(rng() * view.width),
            y = round(rng() * view.height)
          view.ctx.globalAlpha = 0.24 + 0.61 * rng()
          if (weather === 'rain') {
            view.rect(x, y, 1, 3, '#bcceff')
            view.rect(x - 1, y + 3, 1, 2, '#bcceff')
          } else if (i % 9 === 0) sparkle(view, x, y, 1, '#fcfbff')
          else view.dot(x, y, '#e5f8ff')
        }
        view.ctx.globalAlpha = 1
      }
      last = key
    }
    return true
  }
  return { advance: extras.advance, select }
}
function viewFor(el: HTMLElement, night: boolean) {
  const key = [night, innerWidth, innerHeight].join(':')
  const old = plans.get(el)
  if (old?.key === key) return old.steps
  const steps = create(el, night)
  plans.set(el, { key, steps })
  return steps
}
export function preparePass(el: HTMLElement, night: boolean) {
  return duringIdle(viewFor(el, night).advance)
}

export function depart(
  el: HTMLElement,
  night: boolean,
  direction: number,
  near: boolean,
  destination: string,
  fromHistory = false,
) {
  const [sky, bank, trees, plane] = Array.from(el.querySelectorAll('canvas'))
  const cover = near ? 109 : 132,
    reveal = near ? 276 : 329
  const duration = cover + reveal
  const movements: Animation[] = []
  const split = cover / duration
  const track = (item: Element, frames: Keyframe[], options: KeyframeAnimationOptions = {}) => {
    const animation = item.animate(frames, { duration, fill: 'both', ...options })
    animation.id = 'river-camera'
    movements.push(animation)
    return animation
  }
  const shift = (x: number, y = 0, s = 1) =>
    'translate3d(' + direction * x + 'vw,' + y + 'vh,0) scale(' + s + ')'
  const pass = viewFor(el, night)
  const climate = el.closest<HTMLElement>('.site')?.dataset.weather ?? 'wind'
  const weather = destination === 'blog/falling-snow' ? 'snow' : climate
  let raf = 0
  function paint() {
    const end = performance.now() + 3.4
    do {
      if (pass.select(destination, weather)) return
    } while (performance.now() < end)
    raf = requestAnimationFrame(paint)
  }
  paint()
  el.dataset.region = region(destination)
  el.dataset.direction = direction > 0 ? 'forward' : 'reverse'
  el.dataset.mode = near ? 'approach' : 'pan'
  el.hidden = false
  const span = near ? 0.58 : 1
  // Start with an accelerating push, cross the river at speed, coast out.
  function pan(item: Element, amount: number, zoom: number) {
    track(item, [
      { transform: shift(amount * span, 0, 1), easing: 'cubic-bezier(.42,.05,.78,.58)' },
      {
        transform: shift(0.21 * amount * span, 0, zoom),
        offset: split,
        easing: 'cubic-bezier(.16,.56,.32,1)',
      },
      { transform: shift(-amount * span, 0, near ? 1.34 : 1.04) },
    ])
  }
  pan(sky, 12, near ? 1.13 : 1.02)
  pan(bank, 35, near ? 1.22 : 1.07)
  pan(trees, 63, near ? 1.35 : 1.1)
  const fly = (x: number, y: number, s: number) => shift(x, y, s) + ' scaleX(' + direction + ')'
  track(plane, [
    { transform: fly(-71, 14, 0.75), opacity: 0.5 },
    { transform: fly(-17, -3, 0.86), opacity: 1, offset: split },
    { transform: fly(16, -10, 0.84), opacity: 1, offset: 0.52 },
    { transform: fly(78, -25, 0.45), opacity: 0.54 },
  ])
  const old = document.querySelector('.vista canvas, .hero .valley')
  const page = document.querySelector('main .page')
  if (!fromHistory) {
    if (old)
      track(old, [{ transform: 'none' }, { transform: shift(-6 * span, 0, near ? 1.34 : 1.2) }], {
        duration: cover,
        easing: 'ease-in',
      })
    if (page) track(page, [{ opacity: 1 }, { opacity: 0 }], { duration: cover, easing: 'ease-in' })
  }
  function arrive() {
    const next = document.querySelector('.vista canvas, .hero .valley')
    if (next)
      track(next, [{ transform: shift(7 * span, 0, near ? 1.38 : 1.22) }, { transform: 'none' }], {
        duration: reveal,
        fill: 'backwards',
        easing: 'cubic-bezier(.18,.77,.28,1)',
      })
  }
  if (fromHistory) for (const animation of movements) animation.currentTime = cover
  function fade() {
    arrive()
    // Clear the horizon first. The grove and courier stay in front instead
    // of dissolving all layers over the next page's text at the same time.
    function clear(item: Element, hold: number, clear: number) {
      track(
        item,
        [{ opacity: 1 }, { opacity: 1, offset: hold }, { opacity: 0, offset: clear }, { opacity: 0 }],
        { duration: reveal },
      )
    }
    clear(sky, 0.07, 0.31)
    clear(bank, 0.16, 0.45)
    clear(trees, 0.24, 0.76)
    return el.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.33 }, { opacity: 0, offset: 0.97 }, { opacity: 0 }],
      {
        duration: reveal,
        fill: 'both',
      },
    )
  }
  return {
    veil: fromHistory
      ? fade()
      : el.animate([{ opacity: 0 }, { opacity: 0.085, offset: 0.21 }, { opacity: 1 }], {
          duration: cover,
          fill: 'both',
          easing: 'cubic-bezier(.52,.1,.48,1)',
        }),
    fade,
    cancel() {
      cancelAnimationFrame(raf)
      for (const a of movements) a.cancel()
      el.hidden = true
    },
  }
}
