import { test, expect } from '@fixtures'
import { graphqlOperation, isGraphql } from '@utils/graphql'

test.describe('GraphQL mocking', () => {
  test('mocks one operation by name', async ({ page, dealsPage }) => {
    await page.route(isGraphql, async (route) => {
      if (graphqlOperation(route.request()) !== 'DuckOfTheDay') return route.fallback()
      await route.fulfill({ json: { data: { duckOfTheDay: { id: 'golden', name: 'Golden Duck', price: 99 } } } })
    })

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day: Golden Duck ($99.00)')
  })

  test('a GraphQL error is shown as "unavailable", without the upstream message', async ({ page, dealsPage }) => {
    // A failing field resolver still answers 200 OK, with an `errors` array: the status code alone proves nothing.
    // (Request, validation and transport errors can get other statuses.) The shape the spec requires for a field
    // error: the nullable field is null, and the error names it in `path`.
    await page.route(isGraphql, (route) =>
      route.fulfill({
        json: { data: { duckOfTheDay: null }, errors: [{ message: 'Upstream timeout', path: ['duckOfTheDay'] }] },
      }),
    )

    await dealsPage.goto()

    await expect(dealsPage.duckOfTheDay).toHaveText('Duck of the day is unavailable.')
    await expect(page.locator('body')).not.toContainText('Upstream timeout')
  })

  // Proof for the article's claim, not an app check: the glob has to match the query string too
  test("a '**/graphql' glob never sees a GET query", { tag: '@demo' }, async ({ page, dealsPage }) => {
    const seen: string[] = []
    await page.route('**/graphql', (route) => {
      seen.push(route.request().url())
      return route.fallback()
    })

    await dealsPage.goto()

    // The real server answered, and the route was never asked
    await expect(dealsPage.duckOfTheDay).toContainText('Duck of the day: ')
    expect(seen).toEqual([])
  })
})
