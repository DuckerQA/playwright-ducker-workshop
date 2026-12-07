import { test, expect } from '@fixtures'

// route.continue() changes the request on its way out; the real server still answers.
test.describe('Editing requests on the way out', () => {
  test('a request rewritten to ?fail=500 makes the real server fail, and the page says so', async ({
    page,
    dealsPage,
  }) => {
    await page.route('**/api/deals?*', async (route) => {
      const url = new URL(route.request().url())
      url.searchParams.set('fail', '500') // every Ducker Shop endpoint honours ?fail=<status>
      await route.continue({ url: url.toString() })
    })

    await dealsPage.goto()

    await expect(dealsPage.errorAlert).toBeVisible()
    await expect(dealsPage.retryButton).toBeVisible()
    await expect(dealsPage.cards).toHaveCount(0)
  })

  test('an HTTP 500 is a response, an abort is a failed request', async ({ page, dealsPage }) => {
    const failed: string[] = []
    page.on('requestfailed', (request) => failed.push(request.url()))

    // 500 from the real server: the app must read the status itself, Playwright sees no failed request
    await page.route('**/api/deals?*', async (route) => {
      const url = new URL(route.request().url())
      url.searchParams.set('fail', '500')
      await route.continue({ url: url.toString() })
    })
    await dealsPage.goto()
    await expect(dealsPage.errorAlert).toBeVisible()
    expect(failed.filter((u) => u.includes('/api/deals'))).toHaveLength(0)

    // Network failure: no response at all, so requestfailed fires
    await page.unroute('**/api/deals?*')
    await page.route('**/api/deals?*', (route) => route.abort('failed'))
    await dealsPage.retryButton.click()
    await expect(dealsPage.errorAlert).toBeVisible()
    await expect.poll(() => failed.filter((u) => u.includes('/api/deals')).length).toBeGreaterThan(0)
  })
})
