import { readFileSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Ship the notices inside the standalone document, outside the rendered page.
function includeNotices(): Plugin {
  return {
    name: 'river-license-notices',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const packages = [
          'react',
          'react-dom',
          'scheduler',
          'lucide-react',
          '@fontsource/jersey-10',
          '@fontsource-variable/space-grotesk',
          'animejs',
        ]
        const notices = packages.map(
          (name) =>
            name +
            '\n' +
            readFileSync('node_modules/' + name + '/LICENSE' + (name === 'animejs' ? '.md' : ''), 'utf8'),
        )
        notices.push('React Bits Magnet\n' + readFileSync('REACT-BITS-LICENSE.md', 'utf8'))
        const contents = JSON.stringify(notices).replaceAll('<', '\\u003c')
        return html.replace(
          '</body>',
          '<script type="application/json" id="third-party-notices">' + contents + '</script>\n</body>',
        )
      },
    },
  }
}

// A deployed directory site serves its own 404, even several folders deep.
// Do the same in preview instead of serving the home page with broken assets.
function directoryPreview(): Plugin {
  return {
    name: 'river-directory-preview',
    configurePreviewServer(server) {
      const output = resolve(server.config.root, server.config.build.outDir)
      const files = new Set(
        readdirSync(output, { recursive: true, encoding: 'utf8' }).map(
          (file) => '/' + file.split(sep).join('/'),
        ),
      )
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (files.has(path + '/index.html')) {
          res.writeHead(308, { Location: path + '/' + url.search })
          return res.end()
        }
        if (files.has(path) || (path.endsWith('/') && files.has(path + 'index.html'))) return next()
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(readFileSync(resolve(output, '404.html')))
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), includeNotices(), directoryPreview()],
  build: { target: 'es2022' },
})
