import type { Route } from './routes'

const spring = 'cubic-bezier(.18,.93,.28,1.08)'
const glide = 'cubic-bezier(.18,.78,.24,1)'

// Run on the destination only. No permanent transform is left on a card or
// heading; that would make hovering, focusing and opening an article jump.
export function enterPage(page: Route, section: HTMLElement, direction: number) {
  if (!section.animate) return () => {}
  const far = page.kind === page.section
  const animations: Animation[] = []
  const amount = far ? 1 : 0.72
  function enter(selector: string, x: number, y: number, delay: number, interval = 0, turn = 0) {
    const items = section.querySelectorAll<HTMLElement>(selector)
    items.forEach((el, i) => {
      const rotate = turn * (items.length > 1 ? i - (items.length - 1) / 2 : 1)
      const offset = Math.min(i, 4) * interval + delay
      const a = el.animate(
        [
          {
            opacity: far ? 0.16 : 0.55,
            translate: x * amount + 'px ' + y * amount * direction + 'px',
            rotate: rotate + 'deg',
            scale: far ? '0.965' : '0.988',
          },
          { opacity: 1, offset: 0.58 },
          { opacity: 1, translate: '0px 0px', rotate: '0deg', scale: '1' },
        ],
        { duration: far ? 465 : 365, delay: offset, easing: turn ? spring : glide, fill: 'backwards' },
      )
      a.id = 'river-arrival'
      animations.push(a)
    })
  }
  switch (page.kind) {
    case 'home':
      // The title already runs its own character-by-character intro.
      break
    case 'about':
      enter('.workspace', -45, 13, 0, 0, -2.6)
      enter('.bio', 34, 18, 46)
      break
    case 'projects':
      enter('.section-top', -18, 12, 0)
      enter('.project', 0, 54, 20, 63, 3)
      break
    case 'blog':
      enter('.section-top,.filter-rack', -18, 16, 0, 38)
      enter('.post', 38, 19, 38, 38)
      break
    case 'postcard':
      enter('.letter-space', -48, 38, 0, 0, -7)
      enter('.postal-title,.letter-work', 30, 13, 44, 65)
      break
    case 'lab':
      enter('.section-top', -18, 12, 0)
      enter('.bench-card', 0, 43, 12, 74, 3)
      enter('.demo-link', 30, 13, 64, 32)
      break
    case 'project':
    case 'article':
      enter('.trail,.detail-lead,.article-head', -14, 18, 0, 30)
      enter('.study,.reading-grid', 0, 25, 65)
      break
    case 'map':
    case 'missing':
    case 'stamp':
    case 'resume':
      enter('.section > *', 0, 26, 0, 35)
      break
    case 'contact':
      enter('.contact-content h1, .contact-content p, .contact-content .hero-actions', 0, 31, 26, 62)
      break
  }
  return () => animations.forEach((a) => a.cancel())
}
