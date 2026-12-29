import { progressive } from '../idle'
import { Pixel, abs } from './pixel'
import { layout } from './layout'
import { prepareSky } from './sky'
import { prepareLake } from './lake'
import { prepareRidges } from './ridges'
import { prepareShore } from './shore'
import { prepareCliff } from './cliff'
import { prepareTraveler } from './traveler'
import { prepareWeather } from './weather'
import { prepareWind, drawTap, type Tap } from './wind'

// Input and navigation may arrive between any two layers. Both an immediate
// mount and an idle preload consume the same sequence of drawing operations.
function* terrain(width: number, height: number, night: boolean) {
  const l = layout(width, height, night)
  const { w, h } = l
  const sky = yield* prepareSky(l)
  yield
  const ridges = yield* prepareRidges(l)
  const lake = prepareLake(l)
  const shore = yield* prepareShore(l)
  yield
  const cliff = prepareCliff(l)
  yield
  const traveler = prepareTraveler(l)
  const wind = prepareWind(l)
  const weather = prepareWeather(l)
  return (canvas: HTMLCanvasElement) => {
    const p = new Pixel(w, h, canvas)
    let taps: Tap[] = []
    return {
      render(time: number, dx = 0, dy = 0, rain = 0, snow = 0) {
        sky(p, time, dx, dy)
        wind.birds(p, time)
        p.paste(ridges, -l.pad + dx * 0.27, 0)
        weather.hills(p, time, rain, snow)
        lake(p, time)
        weather.water(p, time, rain)
        shore.render(p, time, dx, dy)
        p.paste(shore.foreground, -l.pad + dx * 1.3, dy * 1.3)
        cliff(p, time, dx, dy)
        traveler(p, time, dx, dy, rain, snow)
        wind.air(p, time, dx, dy)
        weather.foreground(p, time, rain, snow, dx)
        if (taps.length) {
          taps = taps.filter((tap) => time - tap.start < 1.18)
          taps.forEach((tap) => drawTap(p, tap, time, night))
        }
      },
      tap(u: number, v: number, time: number) {
        let x = u * w,
          y = v * h
        let kind: Tap['kind'] = 'star'
        if (abs(x - l.seatX) < 36 && abs(y - l.seatY + 14) < 35) {
          x = l.seatX + 19
          y = l.seatY - 47
          kind = 'heart'
        } else if (y > l.horizon && u > 0.3 && u < 0.71) {
          kind = 'water'
        }
        if (taps.length > 7) taps.shift()
        taps.push({ x, y, start: time, kind })
      },
    }
  }
}

export function planValley(width: number, height: number, night: boolean) {
  const layers = progressive(terrain(width, height, night))
  return {
    advance: layers.advance,
    mount(canvas: HTMLCanvasElement) {
      return layers.finish()(canvas)
    },
  }
}

export type ValleyPlan = ReturnType<typeof planValley>

// The image on a card has a fixed 3:2 composition, regardless of screen size.
// Printing can reuse the prepared terrain without borrowing the live canvas.
const cards = new Map<boolean, ValleyPlan>()
export function cardValley(night: boolean) {
  let plan = cards.get(night)
  if (!plan) {
    plan = planValley(1200, 800, night)
    cards.set(night, plan)
  }
  return plan
}
