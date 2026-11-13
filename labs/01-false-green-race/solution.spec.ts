import { test, expect } from '@fixtures'

test('typing a full name shows only that duck', async ({ dealsPage }) => {
  await dealsPage.goto()
  await expect(dealsPage.cards).toHaveCount(4)

  await dealsPage.search.fill('D')
  await dealsPage.search.fill('Debug')

  // Assert only after every search has settled: the app says so with aria-busy
  await expect(dealsPage.list).toHaveAttribute('aria-busy', 'false')
  await expect(dealsPage.cards).toHaveCount(1)
})
