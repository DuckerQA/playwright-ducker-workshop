import { test, expect } from '@fixtures'

// Google's "good" threshold (CLS 0.1, https://web.dev/articles/vitals) are for the 75th percentile of
// real visits over a whole session. A lab run of a page that has no reason to move at all is stricter: the
// promo-layout-shift bug scores about 0.02, "good" by Google's measure and still a visible jump.
const BUDGET = { cls: 0.01 }

declare global {
  interface Window {
    __vitals: { cls: number }
  }
}

// layout-shift entries exist in Chromium only. (No LCP budget: against localhost without throttling it can't fail.)
test.describe('Home page Web Vitals', () => {
  test.beforeEach(async ({ page }) => {
    // Observe from the very first paint, before any page script runs
    await page.addInitScript(() => {
      window.__vitals = { cls: 0 }
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) window.__vitals.cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
  })

  test(`layout stays put while content loads (CLS < ${BUDGET.cls})`, async ({ page, homePage }) => {
    await homePage.goto()
    // The late content has arrived: everything that could shift the layout has happened
    await expect(page.locator('#promo-bar')).toHaveText(/free rubber-duck sticker/)

    // The text is in the DOM, but its layout-shift entry is only reported after the next rendered frame.
    // Two animation frames: the first renders the shift, by the second the observer has delivered it.
    const { cls } = await page.evaluate(async () => {
      for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame)
      return window.__vitals
    })
    expect(cls).toBeLessThan(BUDGET.cls)
  })
})
