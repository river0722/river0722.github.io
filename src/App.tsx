import { useEffect, useState } from 'react'
import { type Route, query } from './routes'
import { duringIdle } from './idle'
import { chartPrep } from './scene/places/chart'
import { preparePaper } from './scene/postcard'
import { prepareStops } from './scene/places/panorama'
import { preparePass } from './scene/crossing'
import { useMotion } from './useMotion'
import { useNavigation } from './useNavigation'
import { useItem } from './session'
import { ArticlePage, Blog } from './components/Blog'
import { Contact } from './components/Contact'
import { About, Projects, ProjectPage } from './components/Portfolio'
import { Resume } from './components/Resume'
import { Lab, StampEditor } from './components/Lab'
import { MapPage, MissingPage } from './components/Map'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { prepareLandscapes } from './components/Valley'
import { PageFooter } from './components/Links'
import { PostOffice, prepareLetter } from './components/PostOffice'
import { Starlight } from './components/Starlight'
import { Vista } from './components/Vista'
import { Horizon } from './components/Horizon'
import type { Weather } from './scene/weather'

function initialNight() {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem('river-theme') === 'night'
  } catch {
    return false
  }
}

export function App({ initial }: { initial: Route }) {
  const [night, setNight] = useState(initialNight)
  const [still, setStill] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [weather, changeWeather] = useItem<Weather>('weather', 'wind')
  const [immersive, setImmersive] = useState(false)
  const { route, target, docked, curtain, revision } = useNavigation(initial, still)
  const scenic = route.kind === 'home' || route.kind === 'contact'
  const full = immersive && route.kind === 'home'
  useMotion(still, revision)
  useEffect(() => prepareLandscapes(night), [night])
  useEffect(() => duringIdle(preparePaper), [])
  useEffect(() => {
    if (route.kind === 'stamp') return prepareLetter(night)
  }, [route.kind, night])
  useEffect(() => duringIdle(chartPrep(document.documentElement.clientWidth, night)), [night])
  useEffect(() => {
    if (still || !curtain.current) return
    const layer = curtain.current
    let stop = preparePass(layer, night)
    let timeout = 0
    function warm() {
      clearTimeout(timeout)
      timeout = window.setTimeout(() => {
        stop()
        stop = preparePass(layer, night)
      }, 180)
    }
    window.addEventListener('resize', warm)
    return () => {
      stop()
      window.removeEventListener('resize', warm)
      clearTimeout(timeout)
    }
  }, [night, still, curtain])
  useEffect(() => {
    if (initial.kind === 'home') return prepareStops(night)
  }, [night, initial.kind])
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(motion.matches)
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    setImmersive(false)
    if (route.kind === 'postcard' && query().get('sky') === 'snow') changeWeather('snow')
  }, [route.id, revision])
  useEffect(() => {
    if (!full) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImmersive(false)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [full])
  function onTheme() {
    setNight(!night)
    try {
      localStorage.setItem('river-theme', night ? 'sunset' : 'night')
    } catch {
      /* Session-only mode */
    }
  }
  function content() {
    switch (route.kind) {
      case 'home':
        return (
          <Hero
            weather={weather}
            changeWeather={changeWeather}
            night={night}
            still={still}
            immersive={full}
            toggleStill={() => setStill(!still)}
            toggleScene={() => setImmersive(!full)}
          />
        )
      case 'about':
        return <About night={night} still={still} />
      case 'resume':
        return <Resume />
      case 'projects':
        return <Projects night={night} still={still} />
      case 'project':
        return <ProjectPage project={route.project!} />
      case 'blog':
        return <Blog />
      case 'article':
        return <ArticlePage post={route.article!} still={still} />
      case 'lab':
        return <Lab night={night} still={still} />
      case 'postcard':
        return (
          <PostOffice
            night={night}
            still={still}
            weather={weather}
            changeWeather={changeWeather}
            onTheme={onTheme}
          />
        )
      case 'stamp':
        return <StampEditor />
      case 'map':
        return <MapPage night={night} still={still} />
      case 'contact':
        return <Contact />
      case 'missing':
        return <MissingPage />
    }
  }
  return (
    <div
      data-weather={weather}
      data-page={route.kind}
      className={'site' + (night ? ' night' : '') + (still ? ' still' : '') + (full ? ' immersive' : '')}
    >
      <Header
        active={route.section}
        target={target.section}
        docked={docked}
        still={still}
        weather={weather}
        night={night}
        onTheme={onTheme}
        immersive={full}
      />
      <div ref={curtain} className="crossing" aria-hidden="true" hidden>
        <canvas className="pass-sky" />
        <canvas className="pass-shore" />
        <canvas className="pass-pines" />
        <canvas className="pass-courier" />
      </div>
      <main tabIndex={-1} id="content" aria-label={route.label} className={scenic ? 'scenic' : 'world'}>
        {!scenic && (
          <>
            <Starlight night={night} still={still} />
            <Horizon night={night} section={route.section} still={still} />
          </>
        )}
        {route.kind !== 'home' && <Vista id={route.id} night={night} weather={weather} still={still} />}
        <div key={revision} className="page">
          {content()}
        </div>
        {!scenic && <PageFooter />}
      </main>
    </div>
  )
}
