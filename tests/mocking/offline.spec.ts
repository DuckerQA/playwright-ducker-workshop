import { test, expect } from '@fixtures'

test.describe('Offline', () => {
  test('going offline shows a banner, coming back recovers', async ({ context, dealsPage }) => {
    await dealsPage.goto()
    await expect(dealsPage.cards).toHaveCount(4)

    // Go offline AFTER the page loaded, then trigger an in-app request (page.reload() would throw)
    await context.setOffline(true)
    await dealsPage.refreshButton.click()
    await expect(dealsPage.offlineBanner).toBeVisible()
    await expect(dealsPage.errorAlert).toBeHidden()

    await context.setOffline(false)
    await dealsPage.refreshButton.click()
    await expect(dealsPage.offlineBanner).toBeHidden()
    await expect(dealsPage.cards).toHaveCount(4)
  })
})
