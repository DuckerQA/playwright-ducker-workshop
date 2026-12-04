import { test, expect } from '@fixtures'

// Google's "good" thresholds (CLS 0.1, LCP 2.5 s, https://web.dev/articles/vitals) are for the 75th percentile of
// real visits over a whole session. A lab run of a page that has no reason to move at all is stricter: the
// promo-layout-shift bug scores about 0.02, "good" by Google's measure and still a visible jump.
const BUDGET = { cls: 0.01, lcpMs: 2500 }

declare global {
  interface Window {
    __vitals: { cls: number; lcp: number }
  }
}

// layout-shift and largest-contentful-paint entries exist in Chromium only
test.describe('Home page Web Vitals', () => {
  test.beforeEach(async ({ page }) => {
    // Observe from the very first paint, before any page script runs
    await page.addInitScript(() => {
      window.__vitals = { cls: 0, lcp: 0 }
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) window.__vitals.cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((list) => {
        window.__vitals.lcp = list.getEntries().at(-1)!.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    })
  })

  test(`layout stays put while content loads (CLS < ${BUDGET.cls})`, async ({ page, homePage }) => {
    await homePage.goto()
    // The late content has arrived: everything that could shift the layout has happened
    await expect(page.locator('#promo-bar')).toHaveText(/free rubber-duck sticker/)

    const { cls } = await page.evaluate(() => window.__vitals)
    expect(cls).toBeLessThan(BUDGET.cls)
  })

  test(`the largest content paints within ${BUDGET.lcpMs} ms`, async ({ page, homePage }) => {
    await homePage.goto()
    await expect.poll(() => page.evaluate(() => window.__vitals.lcp)).toBeGreaterThan(0)

    const { lcp } = await page.evaluate(() => window.__vitals)
    expect(lcp).toBeLessThan(BUDGET.lcpMs)
  })
})
