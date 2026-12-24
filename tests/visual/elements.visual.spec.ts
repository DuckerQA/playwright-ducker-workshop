import { test, expect } from '@fixtures'

// Per-element tolerances. The config's maxDiffPixels: 100 suits whole pages; a brand mark deserves none at all.
// Linux baselines only (the `visual` project): docker compose run --rm tests npx playwright test --project=visual

test.describe('Visual regression: elements', { tag: '@visual' }, () => {
  test('the header logo matches with zero tolerance', async ({ homePage }) => {
    await homePage.goto()

    await expect(homePage.header.logo).toHaveScreenshot('logo.png', {
      maxDiffPixels: 0, // No differing pixels allowed...
      threshold: 0, // ...and no per-pixel colour tolerance (default 0.2): as strict as it gets
    })
  })
})
