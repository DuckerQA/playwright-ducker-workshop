import { test, expect } from '@fixtures'

// GraphQL sends everything to one URL: match on the operation name in the body
test.describe('GraphQL mocking', () => {
  test('mocks one operation by name', async ({ page, dealsPage }) => {
    await page.route('**/graphql', async (route) => {
      const body = route.request().postDataJSON() as { operationName?: string }
      if (body.operationName !== 'DuckOfTheDay') return route.fallback()
      await route.fulfill({ json: { data: { duckOfTheDay: { id: 'golden', name: 'Golden Duck', price: 99 } } } })
    })

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day: Golden Duck ($99.00)')
  })

  test('a GraphQL error is shown as "unavailable", not as a crash', async ({ page, dealsPage }) => {
    await page.route('**/graphql', (route) => route.fulfill({ json: { errors: [{ message: 'Upstream timeout' }] } }))

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day is unavailable.')
    await expect(page.locator('body')).not.toContainText('Upstream timeout')
  })
})
