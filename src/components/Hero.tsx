import { useLayoutEffect, useRef, useState, useEffect } from 'react'
import { createTimeline, stagger } from 'animejs'
import { href } from '../routes'
import { profile } from '../content/profile'
import { Valley } from './Valley'
import { Github, Icon } from './PixelIcon'
import { StatusBar } from './StatusBar'
import { Magnet } from './Magnet'

import { WeatherSwitch, type WeatherControl } from './WeatherSwitch'
import { wallpaper } from '../saveImage'

type Props = WeatherControl & {
  night: boolean
  still: boolean
  immersive: boolean
  toggleStill: () => void
  toggleScene: () => void
}

function Title() {
  const parts = ["Hi, I'm ", profile.name]
  return (
    <h1 aria-label={parts.join('')}>
      {parts.map((part, k) => (
        <span aria-hidden="true" key={part} className={k === 1 ? 'gold-name' : ''}>
          {[...part].map((ch, i) => (
            <span className="letter" key={i}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </span>
      ))}
      <span aria-hidden="true" className="sparkle-group">
        <Icon name="star" size={34} />
        <Icon name="star" size={15} />
      </span>
    </h1>
  )
}

export function Hero({ night, still, immersive, toggleStill, toggleScene, weather, changeWeather }: Props) {
  const hero = useRef<HTMLElement>(null)
  const played = useRef(false)
  const lens = useRef<HTMLCanvasElement>(null)
  const scene = useRef<HTMLCanvasElement>(null)
  const [saved, setSaved] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function save() {
    if (!scene.current) return
    wallpaper(scene.current)
    clearTimeout(timer.current)
    setSaved(true)
    timer.current = window.setTimeout(() => setSaved(false), 2000)
  }
  useLayoutEffect(() => {
    if (played.current) return
    played.current = true
    if (still || window.scrollY > innerHeight * 0.65) return
    const el = hero.current!
    const intro = createTimeline({ defaults: { ease: 'out(4)' } })
    intro
      .add(el.querySelectorAll('.status-bar'), { opacity: [0, 1], y: [-16, 0], duration: 520 }, 60)
      .add(
        el.querySelectorAll('.letter'),
        {
          opacity: [0, 1],
          y: [42, 0],
          scale: [0.79, 1],
          duration: 600,
          delay: stagger(38),
          ease: 'outBack(1.36)',
        },
        85,
      )
      .add(
        el.querySelectorAll('.sparkle-group'),
        { opacity: [0, 1], scale: [0, 1], rotate: [-32, 0], duration: 560, ease: 'outBack(2)' },
        520,
      )
      .add(
        el.querySelectorAll('.intro-line, .magnet'),
        { opacity: [0, 1], y: [22, 0], duration: 540, delay: stagger(92) },
        380,
      )
    return () => {
      intro.revert()
    }
  }, [still])
  const mode = immersive ? '返回主页' : '欣赏风景'
  const pause = still ? '播放动画' : '暂停动画'
  return (
    <section id="home" className="hero" ref={hero} aria-label="首页">
      <Valley night={night} still={still} weather={weather} output={scene} lens={lens} />
      <div className="shade" />
      <div className="hero-content" inert={immersive}>
        <StatusBar lens={lens} />
        <Title />
        <p className="intro-line">
          <span>{profile.intro}</span>
          <span className="brief">{profile.compactIntro}</span>
        </p>
        <div className="hero-actions">
          <Magnet disabled={still}>
            <a className="pixel-button primary" href={href('projects')}>
              探索项目 <Icon name="arrow" size={19} />
            </a>
          </Magnet>
          <Magnet disabled={still}>
            <a className="pixel-button secondary" href={profile.github} target="_blank" rel="noreferrer">
              <Github /> GitHub <Icon name="external" size={16} />
            </a>
          </Magnet>
        </div>
      </div>
      <a
        href={href('map')}
        className="scroll-down map-key glass"
        aria-label="河谷地图与站内搜索"
        inert={immersive}
      >
        <Icon name="map" size={22} />
        <span>河谷地图</span>
      </a>
      <div className="weather-position">
        <WeatherSwitch compact weather={weather} changeWeather={changeWeather} />
      </div>
      <div className="scene-controls glass">
        <button
          className="icon-key save-landscape"
          type="button"
          onClick={save}
          aria-label="保存河谷壁纸"
          title="保存河谷壁纸"
        >
          <Icon name={saved ? 'check' : 'camera'} key={saved ? 'saved' : 'ready'} size={20} />
          {saved && (
            <span role="status" className="saved-notice">
              壁纸已生成
            </span>
          )}
        </button>
        <button
          className="icon-key"
          title={pause}
          aria-label={pause}
          onClick={toggleStill}
          aria-pressed={still}
        >
          <Icon name={still ? 'play' : 'pause'} size={19} />
        </button>
        <button
          className="icon-key"
          title={mode}
          aria-label={mode}
          onClick={toggleScene}
          aria-pressed={immersive}
        >
          <Icon name={immersive ? 'collapse' : 'expand'} size={21} />
        </button>
      </div>
    </section>
  )
}
