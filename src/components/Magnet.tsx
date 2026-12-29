// Adapted for two neighboring links from React Bits Magnet, David Haz.
// https://reactbits.dev/animations/magnet · See REACT-BITS-LICENSE.md.
import { useEffect, useRef, type ReactNode } from 'react'

export function Magnet({ children, disabled }: { children: ReactNode; disabled: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const link = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const anchor = wrap.current!,
      inner = link.current!
    if (disabled) return
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      targetX = 0,
      targetY = 0,
      last = 0,
      raf = 0
    function frame(now: number) {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
      last = now
      const steps = Math.ceil(dt * 120)
      for (let i = 0; i < steps; i++) {
        vx += ((300 * (targetX - x) - 25 * vx) * dt) / steps
        vy += ((300 * (targetY - y) - 25 * vy) * dt) / steps
        x += (vx * dt) / steps
        y += (vy * dt) / steps
      }
      const done = Math.hypot(targetX - x, targetY - y, vx, vy) < 0.06
      if (done) {
        x = targetX
        y = targetY
        vx = vy = last = raf = 0
      }
      inner.style.transform = x || y ? 'translate3d(' + x + 'px,' + y + 'px,0)' : ''
      if (!done) raf = requestAnimationFrame(frame)
    }
    function move(e: PointerEvent) {
      if (e.pointerType === 'touch') return
      const rect = anchor.getBoundingClientRect()
      targetX = (e.clientX - rect.left - rect.width / 2) / 12
      targetY = (e.clientY - rect.top - rect.height / 2) / 6
      if (!raf) raf = requestAnimationFrame(frame)
    }
    function reset() {
      targetX = targetY = 0
      if (!raf) raf = requestAnimationFrame(frame)
    }
    anchor.addEventListener('pointermove', move)
    anchor.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    return () => {
      anchor.removeEventListener('pointermove', move)
      anchor.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      cancelAnimationFrame(raf)
      inner.style.transform = ''
    }
  }, [disabled])
  return (
    <div ref={wrap} className="magnet">
      <div ref={link}>{children}</div>
    </div>
  )
}
