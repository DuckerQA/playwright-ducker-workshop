import { test, expect } from '@fixtures'

// Seed for the Playwright Test Agents (planner, generator, healer): a clean, logged-out shop.
// Generated tests start from here, so they get the same fixtures as hand-written ones.
test('seed', async ({ homePage }) => {
  await homePage.goto()
  await expect(homePage.heading).toHaveText('Rubber ducks for testers')
})
