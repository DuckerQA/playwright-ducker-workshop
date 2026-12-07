import { test, expect } from '@fixtures'
import { TEST_CARDS } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

// Full trace for this file even when it passes: open it with `npx playwright show-trace`.
// trace is a worker option: it must be set at the top level of a file, not inside describe().
test.use({ trace: 'on' })

// @demo: shows test.step and custom messages on the checkout journey that tests/checkout already guards
test.describe('Readable failures', { tag: '@demo' }, () => {
  test('checkout, told as steps', async ({ customer: _customer, homePage, checkoutPage, orderPage }) => {
    await test.step('Add a duck to the cart', async () => {
      await homePage.goto()
      await homePage.product('Debug Duck').addToCart()
      await expect(homePage.header.cartCount, 'Cart badge did not update after Add to cart').toHaveText('1')
    })

    await test.step('Pay with an approved card', async () => {
      await checkoutPage.goto()
      await checkoutPage.fillShipping({
        name: 'Quinn',
        address: '1 Pond St',
        method: 'Standard',
        deliveryDate: isoDateFromToday(7),
      })
      await checkoutPage.pay(TEST_CARDS.approved)
    })

    await test.step('See the confirmation', async () => {
      await expect(orderPage.heading, 'No confirmation after a successful payment').toHaveText('Order confirmed')
      await expect(orderPage.total, 'Order total = $14.50 + $4.99 shipping').toHaveText('$19.49')
    })
  })
})
