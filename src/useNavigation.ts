import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  href,
  localFiles,
  portable,
  readLocation,
  readURL,
  routeFor,
  routes,
  synchronizeHead,
  type Route,
} from './routes'
import { navigation } from './content/profile'
import { depart } from './scene/crossing'
import { warmPanorama } from './scene/places/panorama'
import { enterPage } from './arrivals'

type Visit = { route: Route; search: string }
interface Transfer extends Visit {
  address: string
  focus: boolean
}

const nativeEntry = 'valley:native-entry'

// When opened directly from disk, each link loads a new document. Pass only
// routing information to that document so it can offer the same return link.
export function initialRoute() {
  const { route } = readLocation()
  if (localFiles) {
    try {
      const incoming = sessionStorage.getItem(nativeEntry)
      sessionStorage.removeItem(nativeEntry)
      if (incoming && history.state?.riverIndex === undefined) {
        const { destination, state } = JSON.parse(incoming)
        if (destination === route.id) history.replaceState(state, '')
      }
    } catch {
      // Plain file links also work with storage blocked.
    }
  }
  return route
}

export function useNavigation(initial: Route, still: boolean) {
  const [view, setView] = useState({ route: initial, revision: 0 })
  const [toward, setToward] = useState<Route>()
  const [docked, setDocked] = useState(false)
  const curtain = useRef<HTMLDivElement>(null)
  const current = useRef(initial)
  const reduced = useRef(still)
  const stop = useRef(() => {})
  useLayoutEffect(() => {
    reduced.current = still
    if (still) stop.current()
  }, [still])

  useLayoutEffect(() => {
    const overlay = curtain.current!
    const bar = document.querySelector<HTMLElement>('.site-header')!
    const positions = new Map<number, number>()
    const restoreMode = history.scrollRestoration
    history.scrollRestoration = 'manual'
    let index: number = history.state?.riverIndex ?? 0
    let pending: Transfer | undefined
    let wave: Animation | undefined
    let phase: 'cover' | 'reveal' | undefined
    let camera: ReturnType<typeof depart> | undefined
    let stopWarm = () => {}
    let hinted = ''
    let cancelEntry = () => {}
    let held: Animation[] = []
    let serial = 0
    let docked = false
    let previous = location.href
    const rank = (item: Route) => navigation.findIndex((link) => link.id === item.section)
    function bearing(from: Route, to: Route) {
      const order = rank(to) - rank(from) || routes.indexOf(to) - routes.indexOf(from)
      return order < 0 ? -1 : 1
    }
    function scroll() {
      positions.set(index, scrollY)
      if (scrollY > 20 !== docked) {
        docked = !docked
        setDocked(docked)
      }
    }
    // Save only a pixel offset in the browser entry. The in-memory map is
    // faster on back/forward and this fallback also survives a hard refresh.
    function bookmark() {
      const state = history.state
      if (state?.riverIndex !== index || state.riverY === scrollY) return
      try {
        history.replaceState({ ...state, riverY: scrollY }, '')
      } catch {
        // Some browsers lock history as the current document closes.
      }
    }
    // Firefox snapshots history before pagehide. A reload between the most
    // recent scroll and scrollend needs a one-use, per-tab offset.
    const lastPage = 'valley:departure'
    function leave() {
      bookmark()
      try {
        sessionStorage.setItem(lastPage, JSON.stringify([current.current.id, index, scrollY]))
      } catch {
        // History restoration remains available without storage permission.
      }
    }
    function arrival() {
      const fallback = history.state?.riverY ?? 0
      try {
        const saved = sessionStorage.getItem(lastPage)
        if (!saved) return fallback
        sessionStorage.removeItem(lastPage)
        const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        const [route, position, offset] = JSON.parse(saved)
        if (
          entry?.type === 'reload' &&
          route === current.current.id &&
          index === position &&
          Number.isFinite(offset)
        )
          return offset
      } catch {
        // Private windows can block sessionStorage.
      }
      return fallback
    }
    function end() {
      pending = undefined
      phase = undefined
      delete document.documentElement.dataset.departing
      wave?.cancel()
      camera?.cancel()
      camera = undefined
      wave = undefined
      overlay.hidden = true
      bar.removeAttribute('data-travelling')
      setToward(undefined)
    }
    function cancel() {
      serial++
      end()
      cancelEntry()
      held = []
    }
    stop.current = cancel
    function commit(visit: Visit, position: number, focus: boolean, direction: number) {
      const restore = position !== 0 || window.scrollY !== 0
      current.current = visit.route
      synchronizeHead(visit.route)
      flushSync(() => setView((previous) => ({ route: visit.route, revision: previous.revision + 1 })))
      if (restore) {
        window.scrollTo({ top: position, behavior: 'instant' })
        scroll()
      } else {
        positions.set(index, 0)
        if (docked) {
          docked = false
          setDocked(false)
        }
      }
      const main = document.querySelector('main')!
      if (focus) {
        const target =
          visit.route.kind === 'map' && position === 0
            ? main.querySelector<HTMLInputElement>('#site-search')
            : null
        const element = target ?? main
        element.focus({ preventScroll: true })
      }
      if (!reduced.current && !position) cancelEntry = enterPage(visit.route, main, direction)
    }
    function show(visit: Transfer, direction: number) {
      bookmark()
      const from = current.current
      positions.set(index, scrollY)
      // Following "next" preserves the entry that opened this reading path.
      // The back button still visits every intermediate article or case.
      const collection =
        visit.route.kind === 'article' || visit.route.kind === 'project'
          ? from.kind === visit.route.kind
            ? history.state?.collection
            : { id: from.id, index }
          : undefined
      const state = { riverIndex: index + 1, from: from.id, collection }
      if (localFiles) {
        try {
          sessionStorage.setItem(nativeEntry, JSON.stringify({ destination: visit.route.id, state }))
        } catch {
          // Restricted storage can only affect the return shortcut.
        }
        location.assign(visit.address)
        return
      }
      history.pushState(state, '', visit.address)
      index = state.riverIndex
      previous = location.href
      commit(visit, 0, visit.focus, direction)
    }
    function hint(id: string) {
      const night = !!bar.closest('.night')
      const key = [id, night, innerWidth, innerHeight].join(':')
      if (hinted === key) return
      hinted = key
      stopWarm()
      stopWarm = warmPanorama(id, night)
    }
    function preview(e: Event) {
      if (!(e.target instanceof Element) || phase) return
      const a = e.target.closest<HTMLAnchorElement>('a[href]')
      if (
        !a ||
        a.target ||
        a.host !== location.host ||
        a.protocol !== location.protocol ||
        a.hasAttribute('download')
      )
        return
      const target = readURL(new URL(a.href)).route
      if (target.kind !== 'missing' && target.id !== current.current.id) hint(target.id)
    }
    function go(visit: Transfer) {
      if (pending?.address === visit.address) return
      if (location.href === visit.address) {
        cancel()
        window.scrollTo({ top: 0, behavior: reduced.current ? 'instant' : 'smooth' })
        if (visit.focus) document.querySelector('main')?.focus({ preventScroll: true })
        return
      }
      const from = current.current
      const direction = bearing(from, visit.route)
      const near = from.section === visit.route.section
      const continuing =
        phase === 'cover' &&
        wave?.playState === 'running' &&
        overlay.dataset.direction === (direction > 0 ? 'forward' : 'reverse') &&
        overlay.dataset.mode === (near ? 'approach' : 'pan')
      hint(visit.route.id)
      const id = ++serial
      if (!continuing) end()
      cancelEntry()
      pending = visit
      bar.dataset.travelling = visit.route.id
      setToward(visit.route)
      if (reduced.current || !overlay.animate) {
        show(visit, direction)
        if (!localFiles) end()
        return
      }
      phase = 'cover'
      document.documentElement.dataset.departing = ''
      if (!continuing) {
        camera = depart(overlay, !!bar.closest('.night'), direction, near, visit.route.id)
        wave = camera.veil
      }
      // Let the compositor present the fully covered frame before mounting
      // the next page. Its layout and effects then use the inter-frame gap.
      wave!.onfinish = () =>
        window.setTimeout(() => {
          if (serial !== id || phase !== 'cover') return
          delete document.documentElement.dataset.departing
          show(visit, direction)
          if (localFiles) return
          phase = 'reveal'
          wave?.cancel()
          wave = camera!.fade()
          wave.onfinish = () => {
            if (serial === id) end()
          }
        }, 0)
    }
    function travel(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        !(e.target instanceof Element)
      )
        return
      const a = e.target.closest<HTMLAnchorElement>('a[href]')
      if (
        !a ||
        a.target ||
        a.hasAttribute('download') ||
        a.protocol !== location.protocol ||
        a.host !== location.host
      )
        return
      if (a.getAttribute('href')?.startsWith('#') && !portable) return
      const address = new URL(a.href)
      const destination = readURL(address)
      if (destination.route.kind === 'missing') return
      e.preventDefault()
      if (a.hasAttribute('data-return') && index > 0) {
        const { collection, from } = history.state
        const target = destination.route.id
        const distance = from === target ? 1 : collection?.id === target ? index - collection.index : 0
        if (distance > 0 && distance <= index && distance < history.length) {
          cancel()
          history.go(-distance)
          return
        }
      }
      go({
        ...destination,
        address: address.href,
        focus: e.detail === 0 || a.matches('.lookup') || (!!a.closest('nav') && innerWidth <= 760),
      })
    }
    function back() {
      if (
        previous === location.href &&
        current.current.id === readLocation().route.id &&
        index === (history.state?.riverIndex ?? 0)
      )
        return
      const visit = readLocation()
      if (visit.route.id === current.current.id && !portable && location.hash && !visit.legacy) return
      const from = current.current
      cancel()
      const next = history.state?.riverIndex ?? 0
      const direction = bearing(from, visit.route)
      index = next
      previous = location.href
      const position = positions.get(next) ?? history.state?.riverY ?? 0
      commit(visit, position, true, direction)
      if (!reduced.current && typeof overlay.animate === 'function' && from.id !== visit.route.id) {
        phase = 'reveal'
        bar.dataset.travelling = visit.route.id
        const id = ++serial
        camera = depart(
          overlay,
          !!bar.closest('.night'),
          direction,
          from.section === visit.route.section,
          visit.route.id,
          true,
        )
        wave = camera.veil
        wave.onfinish = () => {
          if (serial === id) end()
        }
      }
    }
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (current.current.kind === 'map') document.querySelector<HTMLInputElement>('#site-search')?.focus()
        else
          go({
            route: routeFor('map'),
            search: '',
            address: new URL(href('map'), location.href).href,
            focus: true,
          })
        return
      }
      if (e.key === 'Escape' && phase) cancel()
    }
    // A press during an arrival must not move its target between pointerdown
    // and pointerup. Dismiss only the curtain and hold the pressed element.
    function release() {
      for (const a of held) if (a.playState === 'paused') a.play()
      held = []
    }
    function manual(e: PointerEvent) {
      if (!(e.target instanceof Element) || !e.isPrimary) return
      if (phase === 'cover') {
        if (!e.target.closest('a[href],.menu-button')) cancel()
        return
      }
      if (phase === 'reveal') end()
      if (reduced.current || !e.target.closest('main')) return
      let item: Element | null = e.target
      while (item && item.tagName !== 'MAIN') {
        for (const a of item.getAnimations()) {
          if (a.id === 'river-arrival' && a.playState === 'running') {
            a.pause()
            held.push(a)
          }
        }
        item = item.parentElement
      }
    }
    function wheel() {
      if (phase) cancel()
    }
    function revive(e: PageTransitionEvent) {
      if (e.persisted) {
        cancel()
        scroll()
      }
    }
    // The static page is already readable. Mark interactive readiness separately.
    document.documentElement.dataset.ready = 'true'
    const first = readLocation()
    if (first.legacy && localFiles) {
      location.replace(href(first.route.id))
      return
    }
    const url = first.legacy ? href(first.route.id, first.search) : location.href
    history.replaceState({ ...history.state, riverIndex: index }, '', url)
    previous = location.href
    synchronizeHead(first.route)
    const restore = arrival()
    if (restore) window.scrollTo({ top: restore, behavior: 'instant' })
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('scrollend', bookmark)
    window.addEventListener('pagehide', leave)
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('popstate', back)
    window.addEventListener('hashchange', back)
    window.addEventListener('pageshow', revive)
    document.addEventListener('pointerover', preview, { passive: true })
    document.addEventListener('focusin', preview)
    document.addEventListener('click', travel)
    document.addEventListener('pointerdown', manual)
    document.addEventListener('pointerup', release)
    document.addEventListener('pointercancel', release)
    window.addEventListener('blur', release)
    document.addEventListener('keydown', key)
    return () => {
      cancel()
      history.scrollRestoration = restoreMode
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('scrollend', bookmark)
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('popstate', back)
      window.removeEventListener('hashchange', back)
      window.removeEventListener('pageshow', revive)
      stopWarm()
      document.removeEventListener('pointerover', preview)
      document.removeEventListener('focusin', preview)
      document.removeEventListener('click', travel)
      document.removeEventListener('pointerdown', manual)
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', release)
      window.removeEventListener('blur', release)
      document.removeEventListener('keydown', key)
    }
  }, [])
  return { route: view.route, revision: view.revision, target: toward ?? view.route, docked, curtain }
}
