import { test, expect } from '@fixtures'

test('typing in search is not interrupted by the promo banner', async ({ page, dealsPage }) => {
  await dealsPage.goto()
  await dealsPage.search.click()
  await expect(dealsPage.promo).toBeVisible()

  // Focus must still be where the user left it...
  await expect(dealsPage.search).toBeFocused()
  // ...and typing goes wherever focus is, like a real keyboard
  await page.keyboard.type('Pirate')

  await expect(dealsPage.search).toHaveValue('Pirate')
})
