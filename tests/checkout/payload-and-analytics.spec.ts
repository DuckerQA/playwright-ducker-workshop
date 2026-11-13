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
    const payload: unknown = (await orderRequest).postDataJSON()

    expect(payload).toMatchObject({
      items: [{ productId: 'debug', quantity: 2 }],
      currency: 'USD',
      shippingMethod: expect.stringMatching(/^(standard|express)$/),
      discountCode: 'DUCK10',
    })
    // The server prices the order. A client-side price would be a security hole.
    expect(JSON.stringify(payload)).not.toContain('price')
  })

  test('the purchase event reports the real order value', async ({ page, checkoutPage, orderPage }) => {
    const beacon = page.waitForRequest((r) => r.url().endsWith('/api/analytics'))

    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
    await checkoutPage.pay(TEST_CARDS.approved)
    await expect(orderPage.heading).toHaveText('Order confirmed')

    // 2 x $14.50 + $4.99 shipping
    expect((await beacon).postDataJSON()).toEqual({
      event: 'purchase',
      orderId: await orderPage.orderNumber.textContent(),
      value: 33.99,
      currency: 'USD',
    })
  })
})
