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

    // Hold every order request until both clicks have landed: the race happens every time, not when timing allows
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    let requests = 0
    await page.route('**/api/orders', async (route) => {
      requests++
      await gate
      await route.continue()
    })
    await checkoutPage.placeOrderButton.dblclick()
    release()

    await expect(orderPage.heading).toHaveText('Order confirmed')
    const orders = await customer.api.request.get('/api/orders')
    expect(await orders.json()).toHaveLength(1)
    expect(requests, 'the second click must not even send a request').toBe(1)
  })
})
