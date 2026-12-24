import { test, expect } from '@fixtures'

// Proof for the article's table: what each abort code looks like to Playwright and to the app, per engine.
// Playwright logs the code; the app's fetch() gets the same TypeError every time.
const ENGINES = {
  chromium: {
    thrown: 'TypeError: Failed to fetch',
    failure: {
      timedout: 'net::ERR_TIMED_OUT',
      failed: 'net::ERR_FAILED',
      internetdisconnected: 'net::ERR_INTERNET_DISCONNECTED',
      connectionrefused: 'net::ERR_CONNECTION_REFUSED',
    },
  },
  firefox: {
    thrown: 'TypeError: NetworkError when attempting to fetch resource.',
    failure: {
      timedout: 'NS_ERROR_NET_TIMEOUT',
      failed: 'NS_ERROR_FAILURE',
      internetdisconnected: 'NS_ERROR_OFFLINE',
      connectionrefused: 'NS_ERROR_CONNECTION_REFUSED',
    },
  },
  webkit: {
    thrown: 'TypeError: Load failed',
    failure: {
      timedout: 'Blocked by Web Inspector',
      failed: 'Blocked by Web Inspector',
      internetdisconnected: 'Blocked by Web Inspector',
      connectionrefused: 'Blocked by Web Inspector',
    },
  },
} as const

for (const code of ['timedout', 'failed', 'internetdisconnected', 'connectionrefused'] as const) {
  test(
    `abort('${code}'): Playwright sees the code, the app sees a TypeError`,
    { tag: ['@demo', '@cross'] },
    async ({ page, dealsPage, browserName }) => {
      await dealsPage.goto()
      await page.route('**/api/deals?*', (route) => route.abort(code))

      const failed = page.waitForEvent('requestfailed', (r) => r.url().includes('/api/deals'))
      const thrown = await page.evaluate(() =>
        fetch('/api/deals?q=').then(
          () => 'resolved',
          (error: Error) => `${error.name}: ${error.message}`,
        ),
      )

      expect(thrown).toBe(ENGINES[browserName].thrown)
      expect((await failed).failure()?.errorText).toBe(ENGINES[browserName].failure[code])
    },
  )
}
