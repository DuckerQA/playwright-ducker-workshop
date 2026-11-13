import { test, expect } from '@fixtures'

test('typing a full name shows only that duck', async ({ dealsPage }) => {
  await dealsPage.goto()
  await expect(dealsPage.cards).toHaveCount(4)

  await dealsPage.search.fill('D')
  await dealsPage.search.fill('Debug')

  await expect(dealsPage.cards).toHaveCount(1)
})
