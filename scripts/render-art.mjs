// Regenerate share images from the site's own canvases. No external art
// or runtime image service is required. Run after changing a scene.
import { chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
import { mkdir, writeFile, readdir } from 'node:fs/promises'

const channel =
  process.env.CHROME_CHANNEL || (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined)
const browser = await chromium.launch({ channel })
const directory = new URL('../public/art/', import.meta.url)
try {
  await mkdir(directory, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await page.goto(new URL('../dist/River.html', import.meta.url).href)
  await page.waitForSelector('html[data-ready]')
  const take = async (name, selector) => {
    const art = await page.locator(selector).evaluate((input) => {
      if (input.width === 300 && input.height === 150) throw new Error('Canvas is not ready')
      const card = document.createElement('canvas')
      card.width = 1200
      card.height = 630
      const c = card.getContext('2d')
      c.imageSmoothingEnabled = false
      const studio = input.classList.contains('studio')
      if (studio) {
        c.fillStyle = '#171339'
        c.fillRect(0, 0, card.width, card.height)
      }
      const scale = studio ? 4 : Math.max(card.width / input.width, card.height / input.height)
      const w = Math.round(input.width * scale)
      const h = Math.round(input.height * scale)
      c.drawImage(input, Math.round((card.width - w) / 2), Math.round((card.height - h) / 2), w, h)
      return card.toDataURL().split(',')[1]
    })
    await writeFile(new URL(name + '.png', directory), Buffer.from(art, 'base64'))
  }
  await take('valley', '.valley')
  await page.locator('nav a[href="#/projects/"]').click()
  for (const key of ['pmac', 'esp32', 'journal']) await take(key, '.artwork.' + key)
  await page.locator('nav a[href="#/about/"]').click()
  await take('studio', '.artwork.studio')

  // Small, wide canvases for HTML readers and a separately composed 1.91:1
  // shot for social cards. The running site never requests these assets.
  const entries = await readdir(new URL('../dist/', import.meta.url), { recursive: true })
  const stops = entries
    .map((p) => p.replaceAll('\\', '/'))
    .filter((p) => p.endsWith('/index.html'))
    .map((p) => p.slice(0, -'/index.html'.length))
  stops.push('404')
  for (const name of ['places', 'banners']) await mkdir(new URL(name + '/', directory), { recursive: true })
  for (const id of stops) {
    await page.evaluate((place) => {
      location.hash = '/' + place + '/'
    }, id)
    const selector = '.vista[data-view="' + id + '"] canvas[data-place]'
    await page.waitForSelector(selector)
    const name = id.replaceAll('/', '-')
    const png = await page.locator(selector).evaluate((canvas) => canvas.toDataURL().split(',')[1])
    await writeFile(new URL('banners/' + name + '.png', directory), Buffer.from(png, 'base64'))
    // The error page has a static banner but no public URL or social card.
    if (id === '404') continue
    const style = await page.addStyleTag({ content: '.site .vista{height:630px !important}' })
    await page.waitForFunction((s) => {
      const canvas = document.querySelector(s)
      return Math.abs(canvas.width / canvas.height - 1200 / 630) < 0.018
    }, selector)
    await take('places/' + name, selector)
    await style.evaluate((el) => el.remove())
  }
  console.log('Generated ' + stops.length + ' banners and ' + (stops.length - 1) + ' interior social cards.')
} finally {
  await browser.close()
}
