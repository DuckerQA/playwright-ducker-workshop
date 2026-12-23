import { test, expect } from '@fixtures'
import { isoDateFromToday } from '@utils/dates'
import { TEST_CARDS } from '@factories/order'

// The one journey that must never break: browse, add, pay, see the order in the account.
// Tagged @cross and @mobile, so it also runs in Firefox, WebKit and on both phone presets: some bugs live in one
// engine only (webkit-date-format), and a phone is where most customers pay.
test.describe('Critical path', () => {
  test(
    'a customer buys a duck and finds the order in their account',
    { tag: ['@smoke', '@cross', '@mobile'] },
    async ({ customer: _customer, homePage, checkoutPage, orderPage, accountPage }) => {
      await homePage.goto()
      await homePage.product('Pirate Duck').addToCart()
      await expect(homePage.header.cartCount).toHaveText('1')

      await checkoutPage.goto()
      await checkoutPage.fillShipping({
        name: 'Quinn Tester',
        address: '1 Pond Street',
        method: 'Express',
        deliveryDate: isoDateFromToday(7),
      })
      await checkoutPage.pay(TEST_CARDS.approved)

      await expect(orderPage.heading).toHaveText('Order confirmed')
      // $12.00 + $9.99 express shipping
      await expect(orderPage.total).toHaveText('$21.99')
      const orderId = await orderPage.orderNumber.textContent()

      // The order really exists: it shows up in the account, and the cart is empty again
      await accountPage.goto()
      await expect(accountPage.order(orderId!)).toContainText('$21.99')
      await expect(accountPage.header.cartCount).toHaveText('0')
    },
  )
})
