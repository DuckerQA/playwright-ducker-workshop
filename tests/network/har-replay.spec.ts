import fs from 'node:fs'
import path from 'node:path'
import { test, expect } from '@fixtures'

// Recorded once from the real API and committed: a versioned, reviewable data set.
// Re-record: UPDATE_HAR=1 npx playwright test tests/network/har-replay.spec.ts --project=chromium -g "replays"
const HAR = path.join(import.meta.dirname, '../data/har/deals.har')

// routeFromHAR matches the full URL exactly, so the origin it was recorded on (e.g. localhost:3000) is baked in.
// Replay a per-test copy with the shop's entries moved to the origin under test: same entries, any host/port.
// Only local entries move: a recorded third-party host keeps its own URL instead of turning into the shop.
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1'])
function harFor(baseURL: string | undefined): string {
  const har = JSON.parse(fs.readFileSync(HAR, 'utf8')) as { log: { entries: { request: { url: string } }[] } }
  const origin = new URL(baseURL!).origin
  for (const { request } of har.log.entries) {
    const url = new URL(request.url)
    if (LOCAL_HOSTS.has(url.hostname)) request.url = origin + url.pathname + url.search
  }
  const copy = test.info().outputPath('deals.har')
  fs.writeFileSync(copy, JSON.stringify(har))
  return copy
}

test.describe('HAR record and replay', () => {
  test('replays the recorded deals', async ({ page, dealsPage, baseURL }) => {
    // Recording writes the committed file itself; replay reads the rewritten copy
    const update = !!process.env.UPDATE_HAR
    await page.routeFromHAR(update ? HAR : harFor(baseURL), { url: '**/api/deals?*', update, updateContent: 'embed' })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.deal('Astronaut Duck').price).toContainText('$15.99')
  })

  test('the HAR answers even when the live API is broken', async ({ page, dealsPage, baseURL }) => {
    // Registered first = lower priority. If the HAR did not answer, this 500 would.
    await page.route('**/api/deals?*', (route) => route.fulfill({ status: 500 }))
    await page.routeFromHAR(harFor(baseURL), { url: '**/api/deals?*', notFound: 'fallback' })

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.errorAlert).toBeHidden()
  })
})
