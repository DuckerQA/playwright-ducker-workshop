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

  test('an expired card says the card has expired', async ({ page, checkoutPage }) => {
    await checkoutPage.pay('4000000000000069') // Expired card: the number is the point of this test, so it stays in sight

    await expect(checkoutPage.error).toHaveText('Your card has expired. Please use a different card.')
    await expect(page).toHaveURL('/checkout')
  })

  test('the UI copes with the shop being unreachable (mocked)', async ({ page, checkoutPage }) => {
    // A dropped connection can't be produced on cue against the real backend; route.abort() fails the request
    // at the network level, the branch a declined card (402) never reaches
    await page.route('**/api/orders', (route) => route.abort('connectionfailed'))

    await checkoutPage.pay(TEST_CARDS.approved)

    await expect(checkoutPage.error).toHaveText('We could not reach the shop. Check your connection and try again.')
    // Nothing was lost: still on checkout, and the button works again for a retry
    await expect(page).toHaveURL('/checkout')
    await expect(checkoutPage.placeOrderButton).toBeEnabled()
  })

  test('the UI copes with a server outage (mocked 503)', async ({ page, checkoutPage }) => {
    // A 5xx carries no field errors: the user must not get an empty "Please fix the following:" list
    await page.route('**/api/orders', (route) => route.fulfill({ status: 503, json: { code: 'service_unavailable' } }))

    await checkoutPage.pay(TEST_CARDS.approved)

    await expect(checkoutPage.error).toHaveText('Something went wrong on our side. Please try again in a moment.')
    await expect(page.locator('body')).not.toContainText('503')
    await expect(page).toHaveURL('/checkout')
    await expect(checkoutPage.placeOrderButton).toBeEnabled()
  })
})
