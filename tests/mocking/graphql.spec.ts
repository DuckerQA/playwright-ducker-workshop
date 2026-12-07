import { test, expect } from '@fixtures'

// GraphQL sends everything to one URL: match on the operation name.
// Match by path, not '**/graphql': a glob must match the whole URL, so GET queries (?query=...) would slip past.
const isGraphql = (url: URL) => url.pathname.endsWith('/graphql')
const operationName = (request: { method(): string; url(): string; postDataJSON(): unknown }) =>
  request.method() === 'GET'
    ? new URL(request.url()).searchParams.get('operationName')
    : (request.postDataJSON() as { operationName?: string } | null)?.operationName

test.describe('GraphQL mocking', () => {
  test('mocks one operation by name', async ({ page, dealsPage }) => {
    await page.route(isGraphql, async (route) => {
      if (operationName(route.request()) !== 'DuckOfTheDay') return route.fallback()
      await route.fulfill({ json: { data: { duckOfTheDay: { id: 'golden', name: 'Golden Duck', price: 99 } } } })
    })

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day: Golden Duck ($99.00)')
  })

  test('a GraphQL error is shown as "unavailable", not as a crash', async ({ page, dealsPage }) => {
    // GraphQL reports failures with 200 OK and an `errors` array, so the status code alone proves nothing
    await page.route(isGraphql, (route) => route.fulfill({ json: { errors: [{ message: 'Upstream timeout' }] } }))

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day is unavailable.')
    await expect(page.locator('body')).not.toContainText('Upstream timeout')
  })
})
