import { test, expect, authFile } from '@fixtures'

test.use({ storageState: authFile('user') })

test.describe('Add to cart', () => {
  test(
    'adds a product to the cart of a logged-in user',
    { tag: ['@smoke', '@cross'] },
    async ({ homePage, cartPage }) => {
      await homePage.goto()
      await homePage.product('Debug Duck').addToCart()

      await expect(homePage.status).toHaveText('Debug Duck added to cart')
      await expect(homePage.header.cartCount).toHaveText('1')

      // The message alone proves nothing: check that the cart really holds the item
      await cartPage.goto()
      await expect(cartPage.items).toHaveCount(1)
      await expect(cartPage.item('Debug Duck')).toContainText('1')
      await expect(cartPage.total).toHaveText('$14.50')
    },
  )
})
