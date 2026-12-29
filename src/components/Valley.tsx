import { useLayoutEffect, useRef, type RefObject } from 'react'
import { cardValley, planValley, type ValleyPlan } from '../scene/valley'
import { duringIdle } from '../idle'
import { clamp, lerp } from '../scene/pixel'
import { eclipse } from '../scene/eclipse'
import { makeLens } from '../scene/lens'
import type { Weather } from '../scene/weather'

// Re-entering the same home view reuses the two prepared skies.
let size = ''
const skies = new Map<boolean, ValleyPlan>()
function homeValley(w: number, h: number, night: boolean) {
  if (size !== w + ':' + h) {
    skies.clear()
    size = w + ':' + h
  }
  let plan = skies.get(night)
  if (!plan) {
    plan = planValley(w, h, night)
    skies.set(night, plan)
  }
  return plan
}

// A visitor can enter from an article too. Start just the two reusable
// landscapes in spare time, without mounting or animating any hidden page.
export function prepareLandscapes(night: boolean) {
  const card = cardValley(night)
  const cancelCard = duringIdle(() => card.advance())
  const hero = document.querySelector<HTMLElement>('.hero')
  const cancelHome = hero
    ? undefined
    : duringIdle(homeValley(document.documentElement.clientWidth, innerHeight, night).advance)
  return () => {
    cancelCard()
    cancelHome?.()
  }
}

interface ValleyProps {
  night: boolean
  still: boolean
  weather: Weather
  output: RefObject<HTMLCanvasElement | null>
  lens?: RefObject<HTMLCanvasElement | null>
  postcard?: boolean
  frame?: RefObject<number>
}

export function Valley({ night, still, weather, output, lens, frame, postcard = false }: ValleyProps) {
  const state = useRef({ night, still, weather })
  const refresh = useRef<() => void>(() => {})

  useLayoutEffect(() => {
    state.current = { night, still, weather }
    refresh.current()
  }, [night, still, weather])

  useLayoutEffect(() => {
    const canvas = output.current!
    canvas.getContext('2d', { alpha: false })
    let scene: ReturnType<ValleyPlan['mount']>
    let cancelWarm = () => {}
    function terrain(night: boolean) {
      return postcard ? cardValley(night) : homeValley(width, height, night)
    }
    function scheduleWarm(night: boolean) {
      cancelWarm()
      const plan = terrain(night)
      cancelWarm = duringIdle(plan.advance)
    }
    const old = document.createElement('canvas')
    let refract: ReturnType<typeof makeLens> | undefined
    let transition = 0
    let width = 0,
      height = 0,
      dark = false
    let raf = 0,
      last = 0,
      time = postcard ? 4.2 : 0
    let x = 0,
      y = 0,
      dx = 0,
      dy = 0
    let rain = 0,
      snow = 0
    const area = postcard ? (canvas.closest<HTMLElement>('.letter-space') ?? canvas) : canvas
    let visible =
      area.getBoundingClientRect().top < innerHeight + 140 && area.getBoundingClientRect().bottom > -140

    function draw(now: number) {
      raf = 0
      if (document.hidden) return
      if (!visible) {
        if (postcard) scheduleWarm(state.current.night)
        return
      }
      const { still, night, weather } = state.current
      if (
        last &&
        !still &&
        (document.documentElement.hasAttribute('data-departing') ||
          now - last < 1000 / (postcard && !transition ? 22 : 32))
      ) {
        raf = requestAnimationFrame(draw)
        return
      }
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const resized = w !== width || h !== height
      if (resized || night !== dark || !scene) {
        if (!resized && !still && scene) {
          old.width = canvas.width
          old.height = canvas.height
          old.getContext('2d')!.drawImage(canvas, 0, 0)
          transition = now
        } else transition = 0
        width = w
        height = h
        dark = night
        scene = terrain(night).mount(canvas)
        if (transition) transition = performance.now()
        scheduleWarm(!night)
      }
      const dt = last ? clamp((now - last) / 1000, 0, 0.09) : 0
      last = now
      if (!still) {
        time += dt
        dx = lerp(dx, x, dt * 6)
        dy = lerp(dy, y, dt * 6)
      } else transition = 0
      const step = still || resized ? 1 : 1 - Math.exp(-dt * 5.2)
      rain = lerp(rain, Number(weather === 'rain'), step)
      snow = lerp(snow, Number(weather === 'snow'), step)
      if (frame) frame.current = time
      scene.render(time, dx, dy, rain, snow)
      if (transition) {
        const u = clamp((Math.max(now, transition) - transition) / (postcard ? 780 : 1140))
        if (u < 1) eclipse(canvas, old, u, night)
        else transition = 0
      }
      if (!refract && lens?.current) refract = makeLens(canvas, lens.current)
      if (refract && !canvas.closest('.immersive')) refract(now, still)
      if (!still) raf = requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(raf)
      last = 0
      draw(performance.now())
    }
    refresh.current = restart
    function move(e: PointerEvent) {
      if (state.current.still || e.pointerType === 'touch' || !visible) return
      x = (0.5 - e.clientX / innerWidth) * 9
      y = (0.5 - e.clientY / innerHeight) * 5
    }
    function leave() {
      x = y = 0
    }
    function click(e: MouseEvent) {
      if (!scene || state.current.still) return
      const rect = canvas.getBoundingClientRect()
      scene.tap((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, time)
    }
    const resize = new ResizeObserver(() => {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) restart()
    })
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting
        restart()
      },
      { rootMargin: postcard ? '140px' : '0px' },
    )
    resize.observe(canvas)
    observer.observe(area)
    document.addEventListener('visibilitychange', restart)
    if (!postcard) {
      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
      canvas.addEventListener('click', click)
    }
    restart()
    return () => {
      cancelWarm()
      resize.disconnect()
      observer.disconnect()
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', restart)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('click', click)
    }
  }, [output, lens, postcard, frame])

  return <canvas className={postcard ? 'card-landscape' : 'valley'} ref={output} aria-hidden="true" />
}
