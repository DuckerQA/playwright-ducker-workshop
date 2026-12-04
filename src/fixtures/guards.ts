import path from 'node:path'
import { test as base, expect } from '@playwright/test'

interface GuardOptions {
  // Set to true in a test that expects uncaught page errors on purpose
  allowPageErrors: boolean
  // Auto: map tiles never come from the internet in tests
  localMapTiles: void
}

const TILE = path.join(import.meta.dirname, '../../tests/data/map-tile.png')

// Every test that uses `page` fails if the page threw an uncaught exception,
// even when everything on screen looked right.
export const test = base.extend<GuardOptions>({
  allowPageErrors: [false, { option: true }],

  // The pickup map loads OpenStreetMap tiles. Tests must not depend on (or load) a third-party tile server, and
  // screenshots need the same tiles every time: every tile request gets one local image.
  localMapTiles: [
    async ({ context }, use) => {
      await context.route(/^https:\/\/tile\.openstreetmap\.org\//, (route) => route.fulfill({ path: TILE }))
      await use()
    },
    { auto: true },
  ],

  page: async ({ page, allowPageErrors }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(`${error.name}: ${error.message}`))
    await use(page)
    if (!allowPageErrors) expect(errors, `Uncaught errors in the page (${page.url()})`).toEqual([])
  },
})
