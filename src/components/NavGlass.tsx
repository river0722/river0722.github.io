import { useLayoutEffect, useRef } from 'react'
import { clamp, smooth } from '../scene/pixel'
import { Icon } from './PixelIcon'

// A normal map for a rounded glass lens. Red and green encode the horizontal
// and vertical sample offsets. Its texture depends on size, never on a frame.
function normalMap(width: number, height: number, radius: number) {
  const map = document.createElement('canvas')
  map.width = width
  map.height = height
  const c = map.getContext('2d')!
  const image = c.createImageData(width, height)
  const pixels = image.data
  const r = Math.min(width / 2, height / 2, radius)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x + 0.5,
        v = y + 0.5
      const dx = u - clamp(u, r, width - r),
        dy = v - clamp(v, r, height - r)
      const normal = Math.hypot(dx, dy)
      const edge = smooth(clamp(1 - (r - normal) / 7))
      const bend = -(0.32 * edge + Math.sin(edge * Math.PI) * 0.16)
      const k = (x + y * width) * 4
      pixels[k] = (0.5 + (dx / r) * bend) * 255
      pixels[k + 1] = (0.5 + (dy / r) * bend) * 255
      pixels[k + 3] = 255
    }
  }
  c.putImageData(image, 0, 0)
  return map.toDataURL()
}

export function NavGlass({ index, still }: { index: number; still: boolean }) {
  const lens = useRef<HTMLSpanElement>(null)
  const texture = useRef<SVGFEImageElement>(null)
  const previous = useRef(index)
  const drop = useRef<HTMLSpanElement>(null)
  const wake = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (!CSS.supports('backdrop-filter', 'url("#river-bend")')) return
    const surface = lens.current!,
      map = texture.current!
    const nav = surface.closest('nav')!
    let last = ''
    const observer = new ResizeObserver((entries) => {
      const { width: w, height: h } = entries[0].contentRect
      if (w < 1 || h < 1) return
      if (innerWidth <= 760) {
        nav.classList.remove('refracting')
        last = ''
        return
      }
      // The SVG only holds filter definitions and has a zero-sized viewport.
      // Percentage lengths on feImage can resolve against that viewport,
      // leaving the bottom and right edges of the backdrop unfiltered.
      map.setAttribute('width', String(w))
      map.setAttribute('height', String(h))
      const width = Math.round(w / 2),
        height = Math.round(h / 2)
      const key = width + ':' + height
      if (last === key) return
      last = key
      map.setAttribute('href', normalMap(width, height, Math.min(height / 2, 15)))
      nav.classList.add('refracting')
    })
    observer.observe(surface)
    return () => {
      observer.disconnect()
      nav.classList.remove('refracting')
    }
  }, [])
  useLayoutEffect(() => {
    const amount = index - previous.current
    previous.current = index
    if (still || amount === 0 || !drop.current?.animate || innerWidth <= 760) return
    // The parent keeps its position on a quick reversal. Only the flexible
    // shell stretches and a smaller, slower drop merges back into it.
    const dir = Math.sign(amount)
    const stretch = Math.min(1.86, 1.3 + Math.abs(amount) * 0.14)
    const shift = (n: number) => 'translate3d(' + -dir * n + '%,0,0)'
    const period = 550
    const spring = drop.current.animate(
      [
        { transform: 'scale(1)', offset: 0 },
        { transform: shift(13) + ' scale(' + stretch + ',.77)', offset: 0.21 },
        { transform: shift(5) + ' scale(1.17,.96)', offset: 0.45 },
        { transform: 'scale(.91,1.065)', offset: 0.64 },
        { transform: 'scale(1.035,.985)', offset: 0.83 },
        { transform: 'scale(1)', offset: 1 },
      ],
      { duration: period, easing: 'ease-out' },
    )
    const bead = wake.current!.animate(
      [
        { opacity: 0, transform: 'scale(.1)' },
        { opacity: 0.93, transform: shift(410) + ' scale(1.55,.64)', offset: 0.27 },
        { opacity: 0.8, transform: shift(300) + ' scale(.81,.92)', offset: 0.54 },
        { opacity: 0, transform: shift(70) + ' scale(.17)', offset: 1 },
      ],
      { duration: period - 70, easing: 'ease-out' },
    )
    return () => {
      spring.cancel()
      bead.cancel()
    }
  }, [index, still])
  return (
    <span className="nav-optics" ref={lens} aria-hidden="true">
      <svg className="glass-map" width="0" height="0" focusable="false">
        <defs>
          <filter id="river-bend" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage ref={texture} x="0" y="0" preserveAspectRatio="none" result="flow" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="haze" />
            <feDisplacementMap in="haze" in2="flow" xChannelSelector="R" yChannelSelector="G" scale="40" />
          </filter>
        </defs>
      </svg>
      <span className="nav-lustre" />
      <span className="nav-shoal" />
      <span className="nav-halo" />
      <span className="nav-cursor">
        <span className="nav-bead" ref={wake} />
        <span className="nav-drop" ref={drop}>
          <span className="nav-river" />
          <span className="nav-spark">
            <Icon name="star" size={11} />
          </span>
        </span>
      </span>
    </span>
  )
}
