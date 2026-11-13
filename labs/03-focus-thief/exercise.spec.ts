import { test, expect } from '@fixtures'

test('typing in search is not interrupted by the promo banner', async ({ dealsPage }) => {
  await dealsPage.goto()
  await dealsPage.search.click()
  await expect(dealsPage.promo).toBeVisible()

  await dealsPage.search.pressSequentially('Pirate')

  await expect(dealsPage.search).toHaveValue('Pirate')
})
