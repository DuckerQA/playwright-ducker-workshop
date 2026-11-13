import { test, expect } from '@fixtures'
import { TEST_CARDS } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.use({ javaScriptEnabled: false })

test.describe('Without JavaScript', () => {
  test('a customer can still buy a duck', async ({ customer: _customer, homePage, checkoutPage, orderPage }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await expect(homePage.header.cartCount).toHaveText('1')

    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn',
      address: '1 Pond St',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
    await checkoutPage.pay(TEST_CARDS.approved)

    await expect(orderPage.heading).toHaveText('Order confirmed')
    await expect(orderPage.total).toHaveText('$14.98')
  })

  test('JS-only controls are not shown at all (no dead buttons)', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.product('Classic Duck').quickViewButton).toBeHidden()
  })

  test('the JS-only deals page explains itself and links to the products', async ({ page }) => {
    await page.goto('/deals')
    await expect(page.getByText('The deals page needs JavaScript.')).toBeVisible()
    await page.getByRole('link', { name: 'all products' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rubber ducks for testers')
  })
})
