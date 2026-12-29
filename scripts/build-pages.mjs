// Vite bundles the interactive runtime once. Each address also gets a
// complete HTML document so a bookmark or a search crawler needs no router.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { createServer } from 'vite'
import { publicBase, shareTags, subscription } from './public-links.mjs'

const out = 'dist'
const original = await readFile(join(out, 'index.html'), 'utf8')
const inlineScript = original.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/)
const inlineStyle = original.match(/<style[^>]*>([\s\S]*?)<\/style>/)
if (!inlineScript || !inlineStyle || !original.includes('<div id="root"></div>'))
  throw Error('Unexpected Vite template')
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const name = (body, type) =>
  'assets/river-' + createHash('sha256').update(body).digest('hex').slice(0, 12) + '.' + type
const js = name(inlineScript[1], 'js'),
  css = name(inlineStyle[1], 'css')
await mkdir(join(out, 'assets'), { recursive: true })
await writeFile(join(out, js), '(()=>{"use strict";\n' + inlineScript[1] + '\n})();')
await writeFile(join(out, css), inlineStyle[1])
const base = publicBase(process.env.SITE_URL)
const fallback = await readFile('src/fallback.css', 'utf8')
const reader = name(fallback, 'css')
await writeFile(join(out, reader), fallback)
const engine = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
let pages
try {
  const render = await engine.ssrLoadModule('/src/render.tsx')
  pages = render.pages(base)
} finally {
  await engine.close()
}
const urls = []
for (const p of pages) {
  const isError = p.kind === 'missing'
  const prefix = isError ? (base ? new URL(base).pathname : '/') : p.root
  const canonical = base && !isError ? new URL(p.publicPath, base).href : ''
  const title = escape(p.title)
  const description = escape(p.description)
  if (canonical) urls.push(escape(canonical))
  const doc = original
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '')
    .replace(inlineScript[0], '<script defer src="' + prefix + js + '"></script>')
    .replace(inlineStyle[0], '<link rel="stylesheet" href="' + prefix + css + '" />')
    .replace(
      '<html lang="zh-CN">',
      '<html lang="zh-CN" data-root="' +
        prefix +
        '"' +
        (base ? ' data-public="' + escape(base) + '"' : '') +
        '>',
    )
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(
      /<meta name="description"[^>]*>/,
      () => '<meta name="description" content="' + description + '">',
    )
    .replace(/<meta property="og:title"[^>]*>/, () => '<meta property="og:title" content="' + title + '">')
    .replace(
      /<meta property="og:description"[^>]*>/,
      () => '<meta property="og:description" content="' + description + '">',
    )
    .replace(
      /<meta property="og:type"[^>]*>/,
      '<meta property="og:type" content="' + (p.kind === 'article' ? 'article' : 'website') + '">',
    )
    .replace(
      '</head>',
      () =>
        (isError ? '<meta name="robots" content="noindex">' : '') +
        (canonical ? shareTags(p, base, escape) : '') +
        '<noscript><link rel="stylesheet" href="' +
        prefix +
        reader +
        '">' +
        (p.kind === 'home'
          ? ''
          : '<style>.site .vista{background-image:url("' +
            prefix +
            'art/banners/' +
            p.id.replaceAll('/', '-') +
            '.png")}</style>') +
        '</noscript>' +
        '</head>',
    )
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root">' +
        (isError ? p.content.replaceAll('href="./', 'href="' + prefix) : p.content) +
        '</div>',
    )
  await mkdir(dirname(join(out, p.path)), { recursive: true })
  await writeFile(join(out, p.path), doc)
}
// A companion single file is convenient for sending a private draft.
const portable = original
  .replace('<html lang="zh-CN">', '<html lang="zh-CN" data-portable>')
  .replace('</head>', '<meta name="robots" content="noindex"></head>')
await writeFile(join(out, 'River.html'), portable)
if (base) {
  await writeFile(join(out, 'feed.xml'), subscription(pages, base, escape))
  await writeFile(
    join(out, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((url) => '<url><loc>' + url + '</loc></url>').join('\n') +
      '\n</urlset>',
  )
}
console.log('Generated ' + (pages.length - 1) + ' pages, 404.html and the portable River.html.')
