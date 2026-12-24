import { test, expect, type Page } from '@fixtures'

// The rest of the suite blocks service workers (see playwright.config.ts). Here they are the subject.
test.use({ serviceWorkers: 'allow' })

// Wait until the worker is active and controls the page: only then does it see navigations
async function underServiceWorker(page: Page) {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
}

test.describe('Service worker', () => {
  test('without a connection, pages fall back to the offline page', async ({ page, context }) => {
    await underServiceWorker(page)
    await context.setOffline(true)

    await page.goto('/deals')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're offline")
  })

  test('private pages are never served from the cache', async ({ customer, page, accountPage }) => {
    await underServiceWorker(page)
    await accountPage.goto()
    await expect(accountPage.details).toContainText(customer.user.email)

    // The session ends on the server (test hook). The account page must not come back from a cache.
    await expect(await page.request.post('/api/test/expire-session')).toBeOK()
    await accountPage.goto()

    await expect(page).toHaveURL(/\/login\?/)
    await expect(page.getByText(customer.user.email)).toHaveCount(0)
  })
})

// @demo: Playwright behaviour, not a shop feature. A request the worker answers (it fetches /api/deals itself, to
// keep an offline copy) never reaches page.route, so the mock silently stops working. That is why the config
// blocks service workers everywhere else.
test.describe('page.route vs the service worker', { tag: '@demo' }, () => {
  const mockDeal = [{ id: 'golden', name: 'Mock Duck', price: 1, was: 2 }]

  test('once the worker controls the page, the mock is skipped', async ({ page, dealsPage }) => {
    let mocked = 0
    await page.route('**/api/deals?*', (route) => {
      mocked++
      return route.fulfill({ json: mockDeal })
    })

    // First load: the worker registers, but doesn't control this page yet, so the mock answers
    await dealsPage.goto()
    await expect(dealsPage.cards).toHaveCount(1)
    await expect(dealsPage.deal('Mock Duck').price).toContainText('$1.00')
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

    // Reload: the worker fetches /api/deals behind the mock's back. The real deals, and the handler never ran.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.deal('Mock Duck').root).toHaveCount(0)
    expect(mocked).toBe(1)
  })

  test.describe('with service workers blocked', () => {
    test.use({ serviceWorkers: 'block' })

    test('the mock answers on every load', async ({ page, dealsPage }) => {
      let mocked = 0
      await page.route('**/api/deals?*', (route) => {
        mocked++
        return route.fulfill({ json: mockDeal })
      })

      await dealsPage.goto()
      await expect(dealsPage.deal('Mock Duck').price).toContainText('$1.00')
      await page.reload({ waitUntil: 'domcontentloaded' })
      await expect(dealsPage.cards).toHaveCount(1)
      await expect(dealsPage.deal('Mock Duck').price).toContainText('$1.00')
      expect(mocked).toBe(2)
    })
  })
})
