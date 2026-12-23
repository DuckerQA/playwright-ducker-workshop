import { test, expect } from '@fixtures'

test.describe('Delivery estimate', () => {
  test.beforeEach(async ({ customer: _customer, homePage }) => {
    // Checkout needs something in the cart
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
  })

  // beforeEach: a brand-new logged-in customer with Classic Duck in the cart
  test('express shipping shows next day delivery', async ({ checkoutPage }) => {
    await checkoutPage.goto()
    await expect(checkoutPage.deliveryEstimate).toHaveText('3-5 business days')

    await checkoutPage.selectShipping('express')

    await expect(checkoutPage.deliveryEstimate).toHaveText('Next day delivery')
  })
})
