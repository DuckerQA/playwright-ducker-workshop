import { test, expect } from '@fixtures'

test.describe('Race condition in search', () => {
  test('the newest search wins, even when an older response arrives later', async ({ dealsPage }) => {
    await dealsPage.goto()
    await expect(dealsPage.cards).toHaveCount(4)

    // "D" is slow, "Debug" is fast: the "D" response arrives last
    await dealsPage.search.fill('D')
    await dealsPage.search.fill('Debug')

    // Wait for the app to say every search has settled. Asserting right away passes too early:
    // the correct result is on screen for a moment before a buggy app overwrites it.
    // (Waiting for the slow *response* is not enough either: the page still has to process it.)
    await expect(dealsPage.list).toHaveAttribute('aria-busy', 'false')

    await expect(dealsPage.cards).toHaveCount(1)
    await expect(dealsPage.deal('Debug Duck').name).toBeVisible()
  })
})
