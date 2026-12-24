import { test, expect } from '@fixtures'
import { graphqlOperation, isGraphql } from '@utils/graphql'

// Fonts and anti-aliasing differ between operating systems, so baselines come from one place: the Linux image
// CI uses. The `visual` project exists on Linux only (playwright.config.ts). Run and update them with
//   docker compose run --rm tests npx playwright test --project=visual [--update-snapshots]

test.describe('Visual regression', { tag: '@visual' }, () => {
  test('home page', async ({ page, homePage }) => {
    await homePage.goto()
    // The promo text arrives late: wait for the final state, not for a fixed time
    await expect(homePage.promo).toHaveText(/free rubber-duck sticker/)
    await expect(page).toHaveScreenshot('home.png', { fullPage: true })
  })

  test('product page', async ({ page, productPage }) => {
    await productPage.goto('debug')
    await expect(page).toHaveScreenshot('product.png', { fullPage: true })
  })

  test('a product card', async ({ homePage }) => {
    await homePage.goto()
    // A component on its own: a failure points at the card, not at "something on the page"
    await expect(homePage.product('Hotfix Duck').root).toHaveScreenshot('product-card.png')
  })

  test('deals page, with the moving parts pinned', async ({ page, dealsPage }) => {
    // The third-party chat shows up on its own schedule: keep it out instead of racing it
    await page.route('**/thirdparty/**', (route) => route.abort())
    // The duck of the day changes daily. A fixed answer instead of a mask: its name and price format stay in the shot
    await page.route(isGraphql, async (route) => {
      if (graphqlOperation(route.request()) !== 'DuckOfTheDay') return route.fallback()
      await route.fulfill({ json: { data: { duckOfTheDay: { id: 'debug', name: 'Debug Duck', price: 14.5 } } } })
    })
    // A fixed time alone still lets timers run: deals.js shows a promo 800 ms after load, so the capture would
    // sometimes include it. Fake timers, paused before the page loads: the countdown shows 12:00:00 and no timer
    // fires at all, so the promo stays hidden (as in the baseline). install() starts a minute early: its clock keeps
    // running, so pauseAt(now) right after install({ time: now }) is already in the past and throws.
    const now = new Date('2026-12-04T12:00:00Z')
    await page.clock.install({ time: new Date(now.getTime() - 60_000) })
    await page.clock.pauseAt(now)
    await dealsPage.goto()
    await expect(dealsPage.status).toHaveText('4 deals')
    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day: Debug Duck ($14.50)')
    await expect(page).toHaveScreenshot('deals.png', { fullPage: true })
  })

  test('pickup page with the map', async ({ page, pickupPage }) => {
    // Tiles come from tests/data/map-tile.png (auto fixture), so the map looks the same on every run
    await pickupPage.goto()
    await expect(pickupPage.map.locator('img.leaflet-tile-loaded').first()).toBeVisible()
    await pickupPage.choose('Berlin Bath House').click()
    await expect(pickupPage.details).toBeVisible()
    // The click scrolled the page: a full-page capture of a scrolled page paints the sticky header mid-page
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(page).toHaveScreenshot('pickup.png', { fullPage: true })
  })

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('home page', async ({ page, homePage }) => {
      await homePage.goto()
      await expect(homePage.promo).toHaveText(/free rubber-duck sticker/)
      await expect(page).toHaveScreenshot('home-mobile.png', { fullPage: true })
    })
  })
})
