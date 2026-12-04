import { test, expect } from '@fixtures'
import { isoDateFromToday } from '@utils/dates'
import { TEST_CARDS } from '@factories/order'

test.describe('Checkout', () => {
  test('a double click on "Place order" creates one order, not two', async ({
    page,
    customer,
    homePage,
    checkoutPage,
    orderPage,
  }) => {
    await homePage.goto()
    await homePage.product('Debug Duck').addToCart()
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
    await checkoutPage.cardNumber.fill(TEST_CARDS.approved)

    // A slow payment API keeps the first request in flight while the second click lands
    await page.route('**/api/orders', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500))
      await route.continue()
    })
    await checkoutPage.placeOrderButton.dblclick()

    await expect(orderPage.heading).toHaveText('Order confirmed')
    const orders = await customer.api.request.get('/api/orders')
    expect(await orders.json()).toHaveLength(1)
  })
})
