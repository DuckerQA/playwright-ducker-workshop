import { test, expect } from '@fixtures'

test.describe('route.fulfill and route.fetch', () => {
  test('an empty response shows the empty state', async ({ page, dealsPage }) => {
    // Register the route BEFORE the navigation that triggers the request
    await page.route('**/api/deals?*', (route) => route.fulfill({ json: [] }))

    await dealsPage.goto()

    await expect(dealsPage.status).toHaveText('No deals right now')
    await expect(dealsPage.cards).toHaveCount(0)
  })

  // Proof for the article's claim, not an app check: a glob has to match the query string too
  test("a glob without '?*' misses a URL with a query string", { tag: '@demo' }, async ({ page, dealsPage }) => {
    const seen: string[] = []
    // ❌ the page calls /api/deals?q=, this never matches
    await page.route('**/api/deals', (route) => {
      seen.push(route.request().url())
      return route.fallback()
    })

    await dealsPage.goto()

    // The real server answered, and the route was never asked
    await expect(dealsPage.cards).toHaveCount(4)
    expect(seen).toEqual([])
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

  // A held route instead of network throttling (no cross-browser one in Playwright): the same trick on every engine
  test('the loading state is visible while the API is slow', { tag: '@cross' }, async ({ page, dealsPage }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    // Hold the request (it reaches the server only on continue()) until the test has checked the loading state:
    // no sleeps, no guessing
    await page.route('**/api/deals?*', async (route) => {
      await gate
      await route.continue()
    })

    // finally: a failed check still releases the handler instead of leaving it waiting
    try {
      await dealsPage.goto()
      await expect(dealsPage.status).toHaveText('Loading deals…')
    } finally {
      release()
    }
    await expect(dealsPage.status).toHaveText('4 deals')
  })

  test('a real body with an error status is an error, not deals (fulfill with response and status)', async ({
    page,
    dealsPage,
  }) => {
    // Keep the real headers and body, change only the status: fetch() doesn't throw on a 500,
    // so the app must check the status itself instead of rendering whatever JSON came back
    await page.route('**/api/deals?*', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, status: 500 })
    })

    await dealsPage.goto()

    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.cards).toHaveCount(0)
  })
})
