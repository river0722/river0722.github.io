import { articles, type Article } from './content/articles'
import { navigation, profile, projects, type Anchor } from './content/profile'

export type PageKind = Anchor | 'article' | 'project' | 'resume' | 'postcard' | 'stamp' | 'map' | 'missing'

export interface Route {
  id: string
  kind: PageKind
  section: Anchor | null
  label: string
  description: string
  article?: Article
  project?: (typeof projects)[number]
}

const summaries: Record<Anchor, string> = {
  home: profile.name + ' 的个人主页。' + profile.intro,
  about: '在汕头大学读智能制造工程，喜欢运动控制、嵌入式和创意编程。',
  projects: '从机械轨迹、嵌入式圆屏到像素河谷。查看作品、交互图解与开源仓库。',
  blog: '用可动手操作的图解，记录运动控制、嵌入式开发和像素绘制。',
  lab: '亲手设计一枚像素邮票，写一张河谷明信片，或者试试文章里的互动实验。',
  contact: '在 GitHub 找到 River，交流项目思路或反馈问题。',
}

export const routes: Route[] = [
  ...navigation.map(({ id, label }) => ({ id, kind: id, section: id, label, description: summaries[id] })),
  {
    id: 'resume',
    kind: 'resume',
    section: 'about',
    label: '个人简历',
    description: profile.name + ' 的教育背景、技术方向与项目经历，可打印或保存为 PDF。',
  },
  ...projects.map((project): Route => ({
    id: 'projects/' + project.key,
    kind: 'project',
    section: 'projects',
    label: project.title,
    description: project.description,
    project,
  })),
  ...articles.map((article): Route => ({
    id: 'blog/' + article.slug,
    kind: 'article',
    section: 'blog',
    label: article.title,
    description: article.summary,
    article,
  })),
  {
    id: 'postcard',
    kind: 'postcard',
    section: 'lab',
    label: '河谷邮局',
    description: '选一片天空，写下问候，把明信片正反面保存到自己的设备。',
  },
  {
    id: 'lab/stamp',
    kind: 'stamp',
    section: 'lab',
    label: '像素邮票',
    description: '在 16 × 16 的画布上设计邮票，保存为图片或贴在明信片上。',
  },
  {
    id: 'map',
    kind: 'map',
    section: null,
    label: '河谷地图',
    description: '搜索站内页面、项目、博客与互动实验。',
  },
]
export const missing: Route = {
  id: '404',
  kind: 'missing',
  section: null,
  label: '页面未找到',
  description: '这条小径走到了尽头。回到河谷，或在地图里找找目的地。',
}
const byId = new Map(routes.map((route) => [route.id, route]))
export const routeFor = (id: string) => byId.get(id) ?? missing
export const titleFor = (route: Route) =>
  route.kind === 'home' ? profile.name + ' · 个人主页' : route.label + ' · ' + profile.name
export const folder = (id: string) => (id === 'home' ? '' : id + '/')
const web = typeof window !== 'undefined'
export const portable = web && document.documentElement.hasAttribute('data-portable')
export const localFiles = web && location.protocol === 'file:' && !portable
const root = web ? new URL(document.documentElement.dataset.root || '/', location.href) : undefined

// Static rendering uses relative links. The running app keeps the original
// installation root across pushState, also for sites served in a subdirectory.
let relative = './'
let origin = web ? document.documentElement.dataset.public : undefined
export function feedURL() {
  return origin ? new URL('feed.xml', origin).href : undefined
}
export function artFor(route: Route) {
  return route.kind === 'home' ? 'valley' : 'places/' + route.id.replaceAll('/', '-')
}
export function renderFrom(id: string, publicURL?: string) {
  origin = publicURL
  relative = id === 'home' || id === '404' ? './' : '../'.repeat(id.split('/').length)
  return relative
}
export function href(id: string, search = '') {
  if (portable) return '#/' + folder(id) + search
  const tail = folder(id) + (localFiles ? 'index.html' : '') + search
  if (!root) return relative + tail
  const url = new URL(tail, root)
  return localFiles ? url.href : url.pathname + url.search + url.hash
}
export function readURL(input: URL) {
  if (!root) throw Error('A browser URL is required')
  const legacy = input.hash.slice(1).replace(/^\//, '').split('?')[0].replace(/\/$/, '')
  const baseMatch = input.pathname.startsWith(root.pathname)
  const raw = baseMatch ? input.pathname.slice(root.pathname.length) : input.pathname
  const path = raw.replace(/(^|\/)index\.html$/, '').replace(/^\/|\/$/g, '')
  const isLegacy = !!legacy && byId.has(legacy)
  let id = path || 'home'
  let search = input.search
  if (portable || isLegacy) {
    const [fragment, params] = input.hash.slice(1).replace(/^\//, '').split('?')
    id = fragment.replace(/\/$/, '') || 'home'
    search = params ? '?' + params : ''
  }
  return { route: routeFor(id), search, legacy: !portable && isLegacy }
}
export function readLocation() {
  return readURL(new URL(location.href))
}
export function query() {
  return new URLSearchParams(web ? readLocation().search : '')
}
export function setQuery(params: URLSearchParams) {
  const next = params.toString()
  const url = href(readLocation().route.id, next ? '?' + next : '')
  try {
    history.replaceState(history.state, '', url)
  } catch {
    // Some file: origins do not permit query edits without a full reload.
  }
}
export function synchronizeHead(route: Route) {
  document.title = titleFor(route)
  document.querySelector('meta[name="description"]')?.setAttribute('content', route.description)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', route.description)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
  document
    .querySelector('meta[property="og:type"]')
    ?.setAttribute('content', route.article ? 'article' : 'website')
  if (portable) return
  const robots = document.querySelector('meta[name=robots]')
  if (route.kind === 'missing') {
    if (!robots) {
      const tag = document.createElement('meta')
      tag.name = 'robots'
      tag.content = 'noindex'
      document.head.appendChild(tag)
    }
    document.querySelector('link[rel=canonical]')?.remove()
    document.querySelector('meta[property="og:url"]')?.remove()
    return
  }
  robots?.remove()
  if (!origin) return
  const canonical =
    document.querySelector<HTMLLinkElement>('link[rel=canonical]') ?? document.createElement('link')
  canonical.rel = 'canonical'
  canonical.href = new URL(folder(route.id), origin).href
  if (!canonical.isConnected) document.head.appendChild(canonical)
  function update(property: string, value: string) {
    const tag =
      document.querySelector<HTMLMetaElement>('meta[property="' + property + '"]') ??
      document.createElement('meta')
    tag.setAttribute('property', property)
    tag.content = value
    if (!tag.isConnected) document.head.appendChild(tag)
  }
  update('og:url', canonical.href)
  update('og:image', new URL('art/' + artFor(route) + '.png', origin).href)
}
