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
