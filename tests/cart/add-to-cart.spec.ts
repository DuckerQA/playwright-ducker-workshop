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
      // The Quantity cell, not the row: the row's "$14.50" contains a 1 too
      await expect(cartPage.item('Debug Duck').getByRole('cell').first()).toHaveText('1')
      await expect(cartPage.total).toHaveText('$14.50')
    },
  )
})
