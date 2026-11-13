import { test, expect } from '@fixtures'

test.describe('route.fulfill and route.fetch', () => {
  test('an empty response shows the empty state', async ({ page, dealsPage }) => {
    // Register the route BEFORE the navigation that triggers the request
    await page.route('**/api/deals?*', (route) => route.fulfill({ json: [] }))

    await dealsPage.goto()

    await expect(dealsPage.status).toHaveText('No deals right now')
    await expect(dealsPage.cards).toHaveCount(0)
  })

  test('a real response with one injected deal (route.fetch)', async ({ page, dealsPage }) => {
    await page.route('**/api/deals?*', async (route) => {
      const response = await route.fetch()
      const deals = (await response.json()) as unknown[]
      await route.fulfill({ response, json: [...deals, { id: 'golden', name: 'Golden Duck', price: 99, was: 120 }] })
    })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(5)
    await expect(dealsPage.deal('Golden Duck').price).toContainText('$99.00')
  })

  test('the loading state is visible while the API is slow', async ({ page, dealsPage }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    // Hold the response until the test has checked the loading state: no sleeps, no guessing
    await page.route('**/api/deals?*', async (route) => {
      await gate
      await route.continue()
    })

    await dealsPage.goto()
    await expect(dealsPage.status).toHaveText('Loading deals…')

    release()
    await expect(dealsPage.status).toHaveText('4 deals')
  })
})
