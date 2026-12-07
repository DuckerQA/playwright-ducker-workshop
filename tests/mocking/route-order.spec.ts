import { test, expect } from '@fixtures'

const deal = (name: string) => [{ id: name.toLowerCase().replace(/ /g, '-'), name, price: 10, was: 20 }]

// When several routes match one request, who answers? Newest page route first, then older ones, then context routes.
// The first two only show that order (@demo); the third relies on it to check the app's single retry after a 5xx.
// The retry bug itself is owned by error-states.spec.ts (bugs.ts caughtBy), which fault injection proves.
test.describe('Route order', () => {
  test(
    'a page route beats a context route for the same URL',
    { tag: '@demo' },
    async ({ page, context, dealsPage }) => {
      await context.route('**/api/deals?*', (route) => route.fulfill({ json: deal('Context Duck') }))
      await page.route('**/api/deals?*', (route) => route.fulfill({ json: deal('Page Duck') }))

      await dealsPage.goto()

      await expect(dealsPage.cards).toHaveCount(1)
      await expect(dealsPage.deal('Page Duck').price).toBeVisible()
    },
  )

  test(
    'the newest route runs first and fallback() hands over to the older one',
    { tag: '@demo' },
    async ({ page, dealsPage }) => {
      await page.route('**/api/deals?*', (route) => route.fulfill({ json: deal('Older Duck') }))
      let newestSawIt = 0
      await page.route('**/api/deals?*', (route) => {
        newestSawIt++
        return route.fallback()
      })

      await dealsPage.goto()

      await expect(dealsPage.cards).toHaveCount(1)
      await expect(dealsPage.deal('Older Duck').price).toBeVisible()
      expect(newestSawIt).toBe(1)
    },
  )

  test('times: 1 falls through to the earlier route, not straight to the server', async ({ page, dealsPage }) => {
    // Catch-all first, the one-off 503 on top of it. The app retries once after a 5xx,
    // and the retry must be answered by the catch-all, not by the real backend.
    await page.route('**/api/deals?*', (route) => route.fulfill({ json: deal('Catch-all Duck') }))
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 503 }), { times: 1 })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(1)
    await expect(dealsPage.deal('Catch-all Duck').price).toBeVisible()
    await expect(dealsPage.errorAlert).toBeHidden()
  })
})
