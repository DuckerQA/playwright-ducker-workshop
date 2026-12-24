import { test, expect } from '@fixtures'
import { isoDateFromToday } from '@utils/dates'
import { TEST_CARDS } from '@factories/order'

test.describe('What the browser sends', () => {
  test.beforeEach(async ({ customer: _customer, homePage }) => {
    await homePage.goto()
    await homePage.product('Debug Duck').addToCart()
    await homePage.product('Debug Duck').addToCart()
  })

  test('checkout sends the cart, not prices', async ({ page, checkoutPage }) => {
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
      discountCode: 'DUCK10',
    })

    // Start waiting BEFORE the click that triggers the request
    const orderRequest = page.waitForRequest((r) => r.url().endsWith('/api/orders') && r.method() === 'POST')
    await checkoutPage.pay(TEST_CARDS.approved)
    const payload = (await orderRequest).postDataJSON() as { items: unknown }

    expect(payload).toMatchObject({ currency: 'USD', shippingMethod: 'standard', discountCode: 'DUCK10' })
    // The server prices the order. toEqual, not toMatchObject: any extra field on an item
    // (price, unitCost, amount...) fails the test: the server must never trust a price sent by the client.
    expect(payload.items).toEqual([{ productId: 'debug', quantity: 2 }])
  })

  test('the purchase event fires once, with the real order value', async ({ page, checkoutPage, orderPage }) => {
    // Every analytics call, not just the first: a duplicate event is the bug waitForRequest can't see
    const purchaseEvents: unknown[] = []
    page.on('request', (request) => {
      if (request.url().endsWith('/api/analytics')) purchaseEvents.push(request.postDataJSON())
    })

    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
    await checkoutPage.pay(TEST_CARDS.approved)
    await expect(orderPage.heading).toHaveText('Order confirmed')
    const orderId = await orderPage.orderNumber.textContent()
    // The page's scripts send the event before the load event: after it, a second copy would already be here
    await page.waitForLoadState('load')

    // page.on('request') is async: poll instead of reading the array once
    // 2 x $14.50 + $4.99 shipping
    await expect.poll(() => purchaseEvents).toEqual([{ event: 'purchase', orderId, value: 33.99, currency: 'USD' }])
  })
})
