import { test, expect } from '@fixtures'
import { Order } from '@api/schemas'
import { TEST_CARDS } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.describe('The network is evidence', () => {
  test('checkout succeeds by the response body, not only the status code', async ({
    page,
    customer: _customer,
    homePage,
    checkoutPage,
  }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn',
      address: '1 Pond St',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })

    // The page navigates away right after the response, and then its body can no longer be read
    // ("Response body is not available for a response that was navigated away from").
    // route.fetch() passes the request through and hands us the body on the way.
    let status = 0
    let body: unknown
    await page.route('**/api/orders', async (route) => {
      const response = await route.fetch()
      status = response.status()
      body = await response.json()
      await route.fulfill({ response })
    })

    await checkoutPage.pay(TEST_CARDS.approved)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Order confirmed')

    expect(status).toBe(201)
    // A 2xx with { processed: false } would pass a status-only check
    expect(body).toMatchSchema(Order)
    expect(body).toMatchObject({ status: 'confirmed', total: 14.98 })
  })
})
