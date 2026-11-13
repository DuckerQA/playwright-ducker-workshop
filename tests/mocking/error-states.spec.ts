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

  test('one transient 500 is retried automatically and the user never sees it', async ({ page, dealsPage }) => {
    let calls = 0
    page.on('request', (request) => {
      if (request.url().includes('/api/deals')) calls++
    })
    // times: 1 -> only the first request fails, the retry reaches the real server
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 503 }), { times: 1 })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.errorAlert).toBeHidden()
    expect(calls).toBe(2)
  })

  test('a network failure shows the error, not an endless spinner', async ({ page, dealsPage }) => {
    await page.route('**/api/deals?*', (route) => route.abort('failed'))

    await dealsPage.goto()

    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.status).toHaveText('')
  })
})
