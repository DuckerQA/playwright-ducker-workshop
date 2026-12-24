import { test, expect } from '@fixtures'

test.describe('Error states', () => {
  test('a persistent 500 shows an error with a working "Try again"', async ({ page, dealsPage }) => {
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 500, body: 'Internal Server Error' }))

    await dealsPage.goto()
    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.cards).toHaveCount(0)

    // The backend recovers: the retry button must really reload
    await page.unroute('**/api/deals?*')
    await dealsPage.retryButton.click()
    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.errorAlert).toBeHidden()
  })

  test('one transient 503 is retried automatically and the user never sees it', async ({ page, dealsPage }) => {
    let calls = 0
    page.on('request', (request) => {
      if (request.url().includes('/api/deals')) calls++
    })
    // times: 1 -> only the first request fails, the retry reaches the real server
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 503 }), { times: 1 })
    // "Never sees it" covers the whole retry, not just the end: record the alert from the first DOM change
    await dealsPage.recordErrorAlert()

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    // Count once every load has settled (deals.js keeps aria-busy true while a request is in flight), not at the
    // moment 4 cards first appear: a second load that starts later would otherwise slip past the count
    await expect(dealsPage.list).toHaveAttribute('aria-busy', 'false')
    expect(calls).toBe(2)
    expect(await dealsPage.errorAlertWasShown()).toBe(false)
  })

  test('a network failure shows the error, not an endless spinner', async ({ page, dealsPage }) => {
    await page.route('**/api/deals?*', (route) => route.abort('failed'))

    await dealsPage.goto()

    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.status).toHaveText('')
  })

  test('a 404 is an error, not an empty list of deals', async ({ page, dealsPage }) => {
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 404, json: { error: 'Not found' } }))

    await dealsPage.goto()

    // "No deals right now" would tell the shopper there is nothing to buy, when the shop is broken
    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.status).toHaveText('')
  })
})
