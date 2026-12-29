import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { navigation } from '../content/profile'
import { href, routeFor } from '../routes'
import { marker, paintChart, switchback, trail } from '../scene/places/chart'

const landmarks = ['湖畔', '水车小屋', '高架铁路', '河畔书店', '天文台', '灯塔']

export function TrailMap({ night, still }: { night: boolean; still: boolean }) {
  const map = useRef<HTMLDivElement>(null)
  const origin = typeof history === 'undefined' ? null : routeFor(history.state?.from ?? '').section
  useLayoutEffect(() => {
    const area = map.current!
    const [canvas, ...places] = area.querySelectorAll('canvas')
    // These are visible controls. Do not rely on the browser offering an
    // idle period after arrival. Copy prepared tiles on the first frame,
    // sharing a cold visit across frames if their art needs to be built.
    let raf = 0
    function showMarkers() {
      const deadline = performance.now() + 4
      do {
        const pos = navigation.length - places.length
        const tile = places.shift()
        if (!tile) return
        marker(tile, navigation[pos].id, night)
      } while (performance.now() < deadline)
      if (places.length) raf = requestAnimationFrame(showMarkers)
    }
    raf = requestAnimationFrame(showMarkers)
    const spark = area.querySelector<HTMLElement>('.trail-spark')!
    let flight: Animation | undefined
    let visible = false
    function resume() {
      if (!flight) return
      if (!visible || document.hidden) flight.pause()
      else flight.play()
    }
    const observer = new IntersectionObserver((records) => {
      visible = records[records.length - 1].isIntersecting
      resume()
    })
    observer.observe(area)
    document.addEventListener('visibilitychange', resume)
    const draw = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      const route = paintChart(canvas, width, height, night)
      flight?.cancel()
      if (spark.animate && !still) {
        flight = spark.animate(route, { duration: 11700, direction: 'alternate', iterations: Infinity })
        resume()
      }
    })
    draw.observe(area)
    return () => {
      cancelAnimationFrame(raf)
      draw.disconnect()
      flight?.cancel()
      observer.disconnect()
      document.removeEventListener('visibilitychange', resume)
    }
  }, [night, still])
  return (
    <div ref={map} className="trail-map" role="group" aria-label="沿河旅行">
      <canvas className="river-chart" aria-hidden="true" />
      <span aria-hidden="true" className="trail-spark" />
      {navigation.map(({ id, label }, i) => {
        const [x, y] = trail[i]
        const [sx, sy] = switchback[i]
        return (
          <a
            key={id}
            href={href(id)}
            style={{ '--x': x + '%', '--y': y + '%', '--sx': sx + '%', '--sy': sy + '%' } as CSSProperties}
            className={'waypoint' + (id === origin ? ' origin' : '')}
            aria-label={label + ' · ' + landmarks[i]}
            title={landmarks[i]}
          >
            <canvas aria-hidden="true" />
            <span>{label}</span>
          </a>
        )
      })}
    </div>
  )
}
