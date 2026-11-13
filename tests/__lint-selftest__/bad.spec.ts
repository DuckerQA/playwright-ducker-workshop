// Deliberately broken. `npm run lint:selftest` checks that ESLint reports every pattern below.
// If one stops being reported, the lint config silently lost a rule. Never run as a test.
import { test, expect } from '@fixtures'

// ❌ fixme hides a red test (playwright/no-skipped-test with disallowFixme)
test.fixme('hidden failure', async ({ page }) => {
  await page.goto('/')
})

test('every anti-pattern the lint must catch', async ({ page, homePage }) => {
  await homePage.goto()
  // ❌ missing await: the assertion can never fail the test
  expect(homePage.heading).toHaveText('Rubber ducks for testers')
  // ❌ fixed sleep
  await page.waitForTimeout(500)
  // ❌ networkidle
  await page.waitForLoadState('networkidle')
  // ❌ non-retrying assertion
  expect(await homePage.heading.isVisible()).toBe(true)
  // ❌ force skips actionability checks
  await homePage.product('Classic Duck').addToCartButton.click({ force: true })
  // ❌ page-level action instead of a locator
  await page.click('text=Cart')
})
