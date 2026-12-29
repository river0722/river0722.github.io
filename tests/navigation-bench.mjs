// Measure the production site without video capture or the test runner.
// Page commit, camera completion and frame spacing are separate measurements.
import { chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
import { preview } from 'vite'

const args = process.argv.slice(2)
const mobile = args.includes('--mobile')
const rate = Number(args.find((v) => v.startsWith('--cpu='))?.slice(6) ?? 1)
if (!Number.isFinite(rate) || rate < 1) throw new Error('请设置大于等于 1 的 CPU 降速倍数')
const channel =
  process.env.CHROME_CHANNEL || (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined)
const tour = args.includes('--tour')
const cold = args.includes('--cold')
const route = tour
  ? [
      'map',
      'about',
      'resume',
      'projects',
      'projects/valley',
      'projects/pmac',
      'projects/esp32',
      'projects/journal',
      'blog',
      'blog/pixel-river',
      'blog/arc-to-lines',
      'blog/esp32-first-frame',
      'blog/glass-in-the-sky',
      'blog/falling-snow',
      'lab',
      'lab/stamp',
      'postcard',
      'contact',
      'home',
    ]
  : mobile
    ? ['lab', 'contact', 'home', 'projects', 'blog', 'about', 'home']
    : ['contact', 'home', 'projects', 'blog', 'lab', 'about', 'home', 'lab', 'home']

const server = await preview({ preview: { host: '127.0.0.1', port: 4189, open: false }, logLevel: 'error' })
let browser
try {
  browser = await chromium.launch({ channel })
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
  })
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate', { rate })
  // An OS power change or a background tab can change the frequency of
  // requestAnimationFrame. Record the baseline so runs are comparable.
  const period = () =>
    page.evaluate(async () => {
      const stamps = []
      for (let i = 0; i < 16; i++) stamps.push(await new Promise((resolve) => requestAnimationFrame(resolve)))
      const gaps = stamps
        .slice(1)
        .map((stamp, i) => stamp - stamps[i])
        .sort((a, b) => a - b)
      return Math.round(gaps[7] * 10) / 10
    })
  const before = await period()
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('html[data-ready]')
  await page.evaluate(() => document.fonts.ready)
  if (!cold) await page.waitForTimeout(2300 * Math.sqrt(rate))
  const samples = []
  for (const id of route) {
    const main =
      tour &&
      (await page
        .locator('main [href="/' + (id === 'home' ? '' : id + '/') + '"]')
        .first()
        .isVisible())
    if (mobile && !main) {
      await page.locator('.menu-button').click()
      await page.waitForTimeout(440)
    }
    const sample = await page.evaluate(
      async ({ id, main }) => {
        const pathname = id === 'home' ? '/' : '/' + id + '/'
        const anchor = document.querySelector((main ? 'main' : 'nav') + ' [href="' + pathname + '"]')
        if (!anchor) throw Error('找不到目标链接 ' + id + ' ' + location.pathname)
        const pageName = main ? id : anchor.textContent.trim()
        const bar = document.querySelector('.site-header')
        const site = document.querySelector('.site')
        const crossing = document.querySelector('.crossing')
        let reached, revealed
        const frames = []
        let elapsed = 0
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const start = performance.now()
        anchor.click()
        while (elapsed < 3500) {
          await new Promise((resolve) => requestAnimationFrame(resolve))
          const time = performance.now() - start
          frames.push(time - elapsed)
          elapsed = time
          const current =
            site.dataset.page === id ||
            document.querySelector('.vista[data-view="' + id + '"] canvas[data-place]')
          if (current && location.pathname === pathname && document.querySelector('main h1')) {
            reached ??= elapsed
            if (
              crossing.hidden &&
              !bar.hasAttribute('data-travelling') &&
              (main || anchor.hasAttribute('aria-current'))
            )
              revealed ??= elapsed
          }
          if (revealed && elapsed >= revealed + 225) break
        }
        if (!revealed) throw new Error('页面未就位 ' + id)
        frames.sort((a, b) => a - b)
        return {
          页面: pageName,
          内容切换: Math.round(reached),
          镜头结束: Math.round(revealed),
          'P95 帧间隔': Math.round(frames[Math.ceil(frames.length * 0.95) - 1]),
          最长帧间隔: Math.round(frames.at(-1)),
          '≥50ms': frames.filter((t) => t >= 50).length,
        }
      },
      { id, main },
    )
    samples.push(sample)
    await page.waitForTimeout(330)
  }
  function median(key) {
    return samples.map((s) => s[key]).sort((a, b) => a - b)[Math.floor(samples.length / 2)]
  }
  const after = await period()
  const browserVersion = browser.version()
  console.log(
    'Chromium ' + browserVersion,
    viewport.width + '×' + viewport.height,
    'CPU 降速 ' + rate + ' 倍，单位为毫秒',
  )
  console.log('测速前后帧间隔中位数', before, 'ms /', after, 'ms')
  if (Math.abs(before - after) > 2) console.warn('测试期间刷新节奏有变化，建议在稳定环境下重测。')
  console.table(samples)
  if (args.includes('--json'))
    console.log(JSON.stringify({ browserVersion, rate, viewport, tour, cold, before, after, samples }))
  console.log(
    '内容切换中位数',
    median('内容切换'),
    'ms，镜头结束中位数',
    median('镜头结束'),
    'ms，最长帧间隔',
    Math.max(...samples.map((s) => s.最长帧间隔)),
    'ms，帧间隔 ≥50ms 共',
    samples.reduce((n, s) => n + s['≥50ms'], 0),
    '次',
  )
} finally {
  await browser?.close()
  await server.close()
}
