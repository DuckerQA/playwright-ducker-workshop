import path from 'node:path'
import { test, expect } from '@fixtures'

// Recorded once from the real API and committed: a versioned, reviewable data set.
// Re-record: UPDATE_HAR=1 npx playwright test tests/network/har-replay.spec.ts --project=chromium -g "replays"
const HAR = path.join(import.meta.dirname, '../data/har/deals.har')

test.describe('HAR record and replay', () => {
  test('replays the recorded deals', async ({ page, dealsPage }) => {
    await page.routeFromHAR(HAR, { url: '**/api/deals?*', update: !!process.env.UPDATE_HAR, updateContent: 'embed' })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.deal('Astronaut Duck').price).toContainText('$15.99')
  })

  test('the HAR answers even when the live API is broken', async ({ page, dealsPage }) => {
    // Registered first = lower priority. If the HAR did not answer, this 500 would.
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 500 }))
    await page.routeFromHAR(HAR, { url: '**/api/deals?*', notFound: 'fallback' })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.errorAlert).toBeHidden()
  })
})
