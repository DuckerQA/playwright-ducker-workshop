import { test, expect } from '@fixtures'

test.describe('Race condition in search', () => {
  test('the newest search wins, even when an older response arrives later', async ({ page, dealsPage }) => {
    // Hold the response to "D" until "Debug" is on screen, so the older response arrives last on every run.
    // (The shop delays one-letter searches too, but a timer only makes the race likely, not certain.)
    let releaseOlder!: () => void
    const olderHeld = new Promise<void>((resolve) => (releaseOlder = resolve))
    await page.route(
      (url) => url.pathname === '/api/deals' && url.searchParams.get('q') === 'D',
      async (route) => {
        const response = await route.fetch()
        await olderHeld
        await route.fulfill({ response })
      },
    )
    await dealsPage.goto()
    await expect(dealsPage.cards).toHaveCount(4)

    await dealsPage.search.fill('D')
    await dealsPage.search.fill('Debug')
    await expect(dealsPage.cards).toHaveCount(1)
    releaseOlder()

    // Wait for the app to say every search has settled. Asserting right away passes too early:
    // the correct result is on screen for a moment before a buggy app overwrites it.
    await expect(dealsPage.list).toHaveAttribute('aria-busy', 'false')

    await expect(dealsPage.cards).toHaveCount(1)
    await expect(dealsPage.deal('Debug Duck').name).toBeVisible()
  })
})
