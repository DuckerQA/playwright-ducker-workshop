import { test, expect } from '@fixtures'

// route.continue() changes the request on its way out; the real server still answers.
test.describe('Editing requests on the way out', () => {
  test('an injected Bearer token logs the API calls in, without touching the app', async ({
    page,
    dealsPage,
    newCustomerApi,
  }) => {
    // The token of a Premium member. In a real project it comes from the environment (TEST_TOKEN);
    // here a fresh account is made for the test and its session token read from the API context.
    const { api } = await newCustomerApi({ plan: 'premium' })
    const session = (await api.request.storageState()).cookies.find((c) => c.name === 'session')
    // Fail loudly: a missing token would otherwise send "Bearer undefined"
    expect(session, 'No session token for the Premium customer').toBeDefined()
    const token = session!.value

    // A path-only pattern is resolved against baseURL: the first request goes to our API only, never to third
    // parties. A redirect can still carry the token elsewhere (see below).
    await page.route('/api/**', async (route, request) => {
      await route.continue({ headers: { ...request.headers(), authorization: `Bearer ${token}` } })
    })
    await dealsPage.goto()

    // The page itself is logged out; only the API knows the member, who gets the new arrivals early
    await expect(dealsPage.cards).toHaveCount(6)
    await expect(dealsPage.deal('Hotfix Duck').price).toContainText('$14.39')
  })

  // Proof for the article's warning: '**/api/**' also matches somebody else's /api/
  test(
    "'/api/**' stays on our origin, '**/api/**' leaks to third parties",
    { tag: '@demo' },
    async ({ page, dealsPage, baseURL }) => {
      const narrow = new Set<string>()
      const wide = new Set<string>()
      // The fake third party, so nothing leaves the machine
      await page.route('https://tracker.example/**', (route) =>
        route.fulfill({ body: 'ok', headers: { 'access-control-allow-origin': '*' } }),
      )
      // ❌ matches /api/ on any origin
      await page.route('**/api/**', (route) => {
        wide.add(new URL(route.request().url()).host)
        return route.fallback()
      })
      await page.route('/api/**', (route) => {
        narrow.add(new URL(route.request().url()).host)
        return route.fallback()
      })

      await dealsPage.goto()
      await expect(dealsPage.cards).toHaveCount(4)
      // A third-party script calling its own /api/
      await page.evaluate(() => fetch('https://tracker.example/api/collect'))

      const shop = new URL(baseURL!).host
      expect([...narrow]).toEqual([shop])
      expect([...wide]).toEqual([shop, 'tracker.example'])
    },
  )

  // Proof for the article's table: Playwright tells a 500 from a network failure, the app's fetch() too
  test('an HTTP 500 is a response, an abort is a failed request', { tag: '@demo' }, async ({ page, dealsPage }) => {
    const failed: string[] = []
    page.on('requestfailed', (request) => failed.push(request.url()))

    // 500 from the real server (the URL rewritten by continue()): no failed request
    await page.route('**/api/deals?*', async (route) => {
      const url = new URL(route.request().url())
      url.searchParams.set('fail', '500') // every Ducker Shop endpoint honours ?fail=<status>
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
