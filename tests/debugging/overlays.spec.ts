import { test, expect } from '@fixtures'

// "<el> intercepts pointer events" in a click's call log: three ways past an overlay (3d-view-tool article).
// addLocatorHandler is a workaround: it exists to get a test past an overlay, so BUGS=overlay makes it pass on
// purpose (@demo). That bug is caught by tests/cart/add-to-cart.spec.ts, which clicks without a handler.
test.describe('Clicks blocked by an overlay', () => {
  test('a temporary overlay: wait for it to go, then click', async ({ page, dealsPage }) => {
    await dealsPage.goto()

    // The veil covers the deals while they load. A veil that never leaves makes this time out.
    await expect(page.locator('#loading-overlay')).toBeHidden()
    await dealsPage.list.getByRole('link', { name: 'Pirate Duck' }).click()

    await expect(page).toHaveURL('/products/pirate')
  })

  test.describe('workarounds', { tag: '@demo' }, () => {
    test('an overlay that shows up unpredictably: remove it with addLocatorHandler', async ({
      page,
      homePage,
      cartPage,
    }) => {
      const card = homePage.product('Debug Duck')
      // Runs before any action whenever the overlay is visible (with BUGS=overlay; never on the clean shop)
      await page.addLocatorHandler(card.root.locator('.promo-overlay'), async (overlay) => {
        await overlay.evaluate((el) => el.remove())
      })
      await homePage.goto()
      await card.addToCart()

      await cartPage.goto()
      await expect(cartPage.item('Debug Duck')).toHaveCount(1)
    })

    // No bug in the shop's own code to catch here: the chat widget is someone else's, so blocking it is the fix
    test('a third-party script: block it before navigation, the page still works', async ({ page, dealsPage }) => {
      await page.route('**/thirdparty/**', (route) => route.abort())
      await dealsPage.goto()

      await dealsPage.list.getByRole('link', { name: 'Pirate Duck' }).click()

      await expect(page).toHaveURL('/products/pirate')
    })
  })
})
