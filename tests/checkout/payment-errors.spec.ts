import { test, expect } from '@fixtures'
import { isoDateFromToday } from '@utils/dates'
import { TEST_CARDS } from '@factories/order'

test.describe('Payment errors', () => {
  test.beforeEach(async ({ customer: _customer, homePage, checkoutPage }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
  })

  test('a declined card shows a friendly message and leaks nothing', async ({ page, checkoutPage }) => {
    await checkoutPage.pay(TEST_CARDS.insufficientFunds)

    await expect(checkoutPage.error).toHaveText('Payment declined. Please use a different card.')
    // What the user must NOT see matters as much as what they see
    await expect(page.locator('body')).not.toContainText('insufficient_funds')
    await expect(page.locator('body')).not.toContainText('402')
    await expect(page).toHaveURL('/checkout')
  })

  test('the UI copes with a payment provider outage (mocked)', async ({ page, checkoutPage }) => {
    // The real backend never returns this; route.fulfill lets us test the edge case anyway
    await page.route('**/api/orders', (route) =>
      route.fulfill({ status: 402, json: { error: 'Payment declined', code: 'processor_unavailable' } }),
    )

    await checkoutPage.pay(TEST_CARDS.approved)

    await expect(checkoutPage.error).toHaveText('Payment declined. Please use a different card.')
    await expect(page.locator('body')).not.toContainText('processor_unavailable')
  })
})
