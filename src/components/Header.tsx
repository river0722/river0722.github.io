import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { navigation, profile, type Anchor } from '../content/profile'
import { CatLogo, Icon } from './PixelIcon'
import { Ambience } from './Ambience'
import { NavGlass } from './NavGlass'
import { href } from '../routes'
import { Search } from 'lucide-react'
import type { Weather } from '../scene/weather'

const glyph = {
  home: 'home',
  about: 'heart',
  projects: 'folder',
  blog: 'book',
  lab: 'flask',
  contact: 'plane',
} as const

interface Props {
  active: Anchor | null
  target: Anchor | null
  docked: boolean
  weather: Weather
  night: boolean
  onTheme: () => void
  immersive: boolean
  still: boolean
}

export function Header({ night, onTheme, immersive, weather, still, active, target, docked }: Props) {
  const bar = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<Anchor>()
  const position = (key: Anchor | null) => navigation.findIndex((link) => link.id === key)
  function closeMenu() {
    setOpen(false)
    setHover(undefined)
  }
  function moveFocus(e: ReactKeyboardEvent<HTMLElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const nav = e.currentTarget
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'))
    const at = links.findIndex((link) => link === document.activeElement)
    if (at < 0) return
    const last = links.length - 1
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? last
          : e.key === 'ArrowRight' || (open && e.key === 'ArrowDown')
            ? (at + 1) % links.length
            : e.key === 'ArrowLeft' || (open && e.key === 'ArrowUp')
              ? (at + last) % links.length
              : open && e.key === 'Tab'
                ? at + (e.shiftKey ? -1 : 1)
                : -1
    if (next < 0 || next > last) return
    e.preventDefault()
    const item = links[next]
    item.focus({ preventScroll: true })
    if (open) {
      const bottom = item.offsetTop + item.offsetHeight
      if (item.offsetTop < nav.scrollTop) nav.scrollTop = item.offsetTop
      else if (bottom > nav.scrollTop + nav.clientHeight) nav.scrollTop = bottom - nav.clientHeight
    }
  }
  const menuButton = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    closeMenu()
  }, [active])
  const label = night ? '切换到晚霞' : '切换到月夜'

  useLayoutEffect(() => {
    if (!open) return
    const first = bar.current?.querySelector<HTMLAnchorElement>('.nav a')
    if (first) {
      first.parentElement!.scrollTop = 0
      first.focus({ preventScroll: true })
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    function outside(e: Event) {
      if (!bar.current?.contains(e.target as Node)) setOpen(false)
    }
    function resized() {
      if (innerWidth > 760) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    window.addEventListener('resize', resized)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('resize', resized)
    }
  }, [open])

  return (
    <header ref={bar} className={'site-header' + (docked ? ' docked' : '') + (open ? ' menu-open' : '')}>
      <div className="bar-inner">
        <a
          href={href('home')}
          className="brand"
          aria-label={profile.name + ' 首页'}
          onClick={closeMenu}
          inert={immersive}
        >
          <CatLogo />
          <span>{profile.name}</span>
        </a>
        <nav
          className={'nav glass' + (target ? '' : ' no-selection')}
          id="navigation"
          aria-label="主导航"
          inert={immersive}
          style={
            {
              '--at': position(target),
              '--over': position(hover ?? target),
            } as CSSProperties
          }
          onKeyDown={moveFocus}
          onPointerLeave={() => setHover(undefined)}
        >
          <NavGlass index={position(target)} still={still} />
          {navigation.map(({ id, label }) => (
            <a
              key={id}
              href={href(id)}
              aria-current={active === id ? 'page' : undefined}
              className={id === target ? 'chosen' : undefined}
              onClick={closeMenu}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') setHover(id)
              }}
            >
              <Icon name={glyph[id]} size={20} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="utilities">
          {active !== 'home' && (
            <a
              href={href('map')}
              className="icon-key glass lookup"
              aria-label="站内搜索"
              title="河谷地图 · 搜索"
              onClick={closeMenu}
            >
              <Search size={21} />
            </a>
          )}
          <div className="glass climate">
            <Ambience weather={weather} night={night} />
            <button
              className="icon-key theme"
              type="button"
              onClick={onTheme}
              title={label}
              aria-label={label}
              aria-pressed={night}
            >
              <span className="sun-track" aria-hidden="true">
                <span className="sky-dot" />
                <span className="sky-star" />
                <span className="solar">
                  <Icon name="sun" size={18} />
                </span>
                <span className="lunar">
                  <Icon name="moon" size={16} />
                </span>
              </span>
            </button>
          </div>
          <button
            className="icon-key menu-button glass"
            type="button"
            ref={menuButton}
            aria-label={open ? '收起导航' : '展开导航'}
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen(!open)}
            inert={immersive}
          >
            <span aria-hidden="true" className="menu-lines">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
