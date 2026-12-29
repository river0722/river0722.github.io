import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const chrome =
  process.env.CHROME_CHANNEL || (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined)
export default defineConfig({
  testDir: 'tests',
  timeout: 22000,
  expect: { timeout: 5200 },
  reporter: 'line',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4186',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --port 4186 --strictPort',
    url: 'http://127.0.0.1:4186',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: chrome } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    {
      name: 'firefox',
      use: { browserName: 'firefox', launchOptions: { executablePath: process.env.FIREFOX_EXECUTABLE } },
    },
  ],
})
