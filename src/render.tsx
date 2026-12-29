import { renderToStaticMarkup } from 'react-dom/server'
import { App } from './App'
import { artFor, missing, renderFrom, routes, folder, titleFor, type Route } from './routes'

export function pages(publicURL?: string) {
  return [...routes, missing].map((page: Route) => {
    const root = renderFrom(page.id, publicURL)
    return {
      id: page.id,
      label: page.label,
      category: page.article?.tag,
      art: artFor(page),
      kind: page.kind,
      root,
      path: page.kind === 'missing' ? '404.html' : folder(page.id) + 'index.html',
      publicPath: folder(page.id),
      content: renderToStaticMarkup(<App initial={page} />),
      title: titleFor(page),
      description: page.description,
    }
  })
}
