import { expect, test, type Page } from '@playwright/test'
import { folder, routes } from '../src/routes'

async function ready(page: Page, href: string, still = false) {
  await page.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference' })
  await page.goto(href)
  await page.waitForSelector('html[data-ready]')
}
async function sample(page: Page) {
  return page.locator('.vista canvas').evaluate((el: HTMLCanvasElement) => {
    // A readback is only used by this test. The animation never samples the GPU.
    const rgba = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data
    let hash = 13
    for (let i = 0; i < rgba.length; i += 4)
      hash = (Math.imul(hash, 31) + rgba[i] + rgba[i + 1] * 7 + rgba[i + 2] * 67) >>> 0
    return hash
  })
}

// Different rendering backends may round a semi-transparent glint up
// by one channel value. Compare every channel against the original buffer.
async function capture(page: Page) {
  const view = page.locator('.vista canvas')
  const original = await view.evaluateHandle(
    (el: HTMLCanvasElement) => el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data,
  )
  return {
    dispose: () => original.dispose(),
    difference: () =>
      view.evaluate((el: HTMLCanvasElement, source) => {
        const rgb = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data
        if (rgb.length !== source.length) throw new Error('Unexpected change of canvas size')
        let max = 0,
          changed = 0
        for (let i = 0; i < rgb.length; i++) {
          const d = Math.abs(rgb[i] - source[i])
          max = Math.max(max, d)
          if (d > 1) changed++
        }
        return { max, changed }
      }, original),
  }
}

test('every destination has distinct painted scenery and there is a real sign at the dead end', async ({
  page,
}) => {
  const names = new Set<string>(),
    pictures = new Set<number>()
  await page.setViewportSize({ width: 390, height: 844 })
  for (const route of routes) {
    if (route.id === 'home') continue
    await ready(page, '/' + folder(route.id), true)
    const vista = page.locator('.vista canvas')
    await expect(vista).toHaveCount(1)
    await expect(vista).toBeInViewport()
    const name = await vista.getAttribute('data-place')
    expect(name, route.id).toBeTruthy()
    expect(name, route.id).not.toBe('sign')
    names.add(name!)
    pictures.add(await sample(page))
  }
  expect(names.size).toBe(routes.length - 1)
  expect(pictures.size).toBe(names.size)
  await ready(page, '/not-a-valley-path/', true)
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'sign')
})

test('scenery freezes off screen, wakes on return, and responds to the system motion setting', async ({
  page,
}) => {
  await ready(page, '/blog/pixel-river/')
  const picture = await sample(page)
  await expect.poll(() => sample(page)).not.toBe(picture)
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.vista')).not.toBeInViewport()
  await page.waitForTimeout(120)
  const away = await sample(page)
  await page.waitForTimeout(280)
  expect(await sample(page)).toBe(away)
  await page.evaluate(() => scrollTo(0, 0))
  await expect.poll(() => sample(page)).not.toBe(away)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.site')).toHaveClass(/still/)
  const paused = await sample(page)
  await page.waitForTimeout(230)
  expect(await sample(page)).toBe(paused)
  const source = await capture(page)
  await page.getByRole('button', { name: '切换到月夜', exact: true }).click()
  await expect.poll(() => sample(page)).not.toBe(paused)
  await page.getByRole('button', { name: '切换到晚霞', exact: true }).click()
  await expect(page.locator('.site')).not.toHaveClass(/night/)
  expect((await source.difference()).max).toBeLessThanOrEqual(1)
  await source.dispose()
})

test('layered travel is reversible, opens a closer view for an article and cleans up its layers', async ({
  page,
}) => {
  await ready(page, '/projects/')
  const trip = page.locator('.crossing')
  await page.locator('nav a[href="/blog/"]').click()
  await expect(trip).toHaveAttribute('data-direction', 'forward')
  await expect(trip).toHaveAttribute('data-mode', 'pan')
  await expect(trip.locator('canvas')).toHaveCount(4)
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'bookshop')
  await expect(trip).toBeHidden()
  await page.locator('.post').first().click()
  await expect(trip).toHaveAttribute('data-mode', 'approach')
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'sailboat')
  await expect(trip).toBeHidden()
  await page.goBack()
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'bookshop')
  await expect(trip).toHaveAttribute('data-direction', 'reverse')
  await expect(trip).toBeHidden()
  await page.goBack()
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'railway')
  await page.goForward()
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'bookshop')
  await expect(trip).toBeHidden()
  expect(
    await page.evaluate(() => document.getAnimations().filter((a) => a.id === 'river-camera').length),
  ).toBe(0)
})

test('the studio easel follows paint and undo even with motion disabled', async ({ page }) => {
  await ready(page, '/lab/stamp/', true)
  const cat = await capture(page)
  await page.getByRole('button', { name: '爱心' }).click()
  expect((await cat.difference()).changed).toBeGreaterThan(100)
  await page.getByRole('button', { name: '撤销' }).click()
  await expect(page.getByRole('button', { name: '橘猫' })).toHaveAttribute('aria-pressed', 'true')
  expect((await cat.difference()).max).toBeLessThanOrEqual(1)
  await cat.dispose()
})

test('the illustrated map has six reachable, separate stops and gets out of the way when searching', async ({
  page,
}) => {
  await ready(page, '/map/', true)
  await expect
    .poll(() =>
      page
        .locator('.waypoint canvas')
        .evaluateAll((items: HTMLCanvasElement[]) => items.filter((c) => c.width !== 300).length),
    )
    .toEqual(6)
  for (const width of [320, 390, 760, 900, 901, 928, 929, 964, 1100, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const centers = await page.locator('.waypoint').evaluateAll((nodes) =>
      nodes.map((item) => {
        const r = item.getBoundingClientRect(),
          parent = item.parentElement!.getBoundingClientRect()
        return [
          r.x - parent.x,
          r.y - parent.y,
          r.right - parent.x,
          r.bottom - parent.y,
          parent.width,
          parent.height,
        ]
      }),
    )
    expect(centers).toHaveLength(6)
    for (const [i, [l, t, r, b, w, h]] of centers.entries()) {
      expect([l >= 0, t >= 0, r <= w, b <= h], String(width)).toEqual([true, true, true, true])
      for (const [a, x, c, y] of centers.slice(i + 1)) expect(l < c && r > a && t < y && b > x).toBe(false)
    }
  }
  const input = page.locator('#site-search')
  await input.fill('弧面 玻璃')
  await expect(page.locator('.trail-map')).toHaveCount(0)
  await input.press('Escape')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('link', { name: '博客 · 河畔书店' }).click()
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'bookshop')
  await page.goBack()
  await page.getByRole('link', { name: '实验室 · 天文台' }).press('Enter')
  await expect(page.locator('.vista canvas')).toHaveAttribute('data-place', 'observatory')
})

test('the static reader gets the correct art for the current address', async ({ browser, baseURL }) => {
  const reader = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    for (const route of ['blog', 'projects/pmac', 'contact']) {
      await reader.goto('/' + route + '/')
      const bank = reader.locator('.vista')
      await expect(bank).toBeInViewport()
      expect(await bank.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain(
        'art/banners/' + route.replace('/', '-') + '.png',
      )
    }
  } finally {
    await reader.close()
  }
})

test('arriving with a stamp reveals the letter first and paints the valley on the first flip', async ({
  page,
}) => {
  await ready(page, '/lab/stamp/', true)
  await page.getByRole('button', { name: '爱心' }).click()
  await page.locator('.stamp-actions a').click()
  const card = page.locator('.paper-flip')
  const scene = card.locator('.card-landscape')
  await expect(card).toHaveAttribute('aria-pressed', 'true')
  await expect(scene).toHaveCount(0)
  await page.locator('textarea').fill('给明天的你留一朵小花。')
  await page.locator('.turn-letter').click()
  await expect(card).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => scene.evaluate((el: HTMLCanvasElement) => el.width)).not.toBe(300)
  await page.locator('.turn-letter').click()
  await expect(page.locator('textarea')).toHaveValue('给明天的你留一朵小花。')
})
