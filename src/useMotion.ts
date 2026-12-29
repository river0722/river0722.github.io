import { useLayoutEffect } from 'react'

/** Only keep decorative animations running while they are in view. Without JavaScript
 * animation support, or after a reduced-motion change, content stays visible. */
export function useMotion(still: boolean, page: number) {
  useLayoutEffect(() => {
    if (still) return
    let previous: HTMLElement | null = null
    function light(e: PointerEvent) {
      if (!(e.target instanceof Element)) return
      const glass = (e.target as Element).closest<HTMLElement>('.glass,.project-body,.pixel-button,.post')
      if (previous !== glass && previous) previous.style.removeProperty('--shine')
      previous = glass
      if (!glass) return
      const box = glass.getBoundingClientRect()
      if (glass.matches('.nav')) {
        const point = glass.querySelector<HTMLElement>('.nav-lustre')
        if (point) point.style.transform = 'translate3d(' + Math.round(e.clientX - box.left) + 'px,0,0)'
        return
      }
      glass.style.setProperty('--shine', (((e.clientX - box.left) / box.width) * 100).toFixed(1) + '%')
    }
    function press(e: PointerEvent) {
      if (!(e.target instanceof Element)) return
      const el = (e.target as Element).closest<HTMLElement>(
        '.glass, .pixel-button, .project-body, .post, .topic-highlight',
      )
      if (!el || e.button !== 0) return
      const rect = el.getBoundingClientRect()
      const ring = document.createElement('span')
      ring.setAttribute('aria-hidden', 'true')
      ring.className = 'tap-glow'
      const pulse = document.createElement('span')
      pulse.style.left = e.clientX - rect.left + 'px'
      pulse.style.top = e.clientY - rect.top + 'px'
      ring.appendChild(pulse)
      el.appendChild(ring)
      ring.addEventListener('animationend', () => ring.remove(), { once: true })
      window.setTimeout(() => ring.remove(), 980)
    }
    document.addEventListener('pointermove', light, { passive: true })
    document.addEventListener('pointerdown', press, { passive: true })
    return () => {
      document.removeEventListener('pointermove', light)
      document.removeEventListener('pointerdown', press)
      previous?.style.removeProperty('--shine')
    }
  }, [still])
  useLayoutEffect(() => {
    if (still) return
    const live = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute('data-awake', entry.isIntersecting)
      },
      { rootMargin: '70px' },
    )
    const observe = () =>
      document
        .querySelectorAll('.hero,.contact-content,.mail-symbol,.story-tile')
        .forEach((el) => live.observe(el))
    observe()
    const posts = document.querySelector('.post-list')
    const changes = new MutationObserver(observe)
    if (posts) changes.observe(posts, { childList: true })
    return () => {
      live.disconnect()
      changes.disconnect()
    }
  }, [still, page])
}
