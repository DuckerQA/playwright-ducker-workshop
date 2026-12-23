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

  test('the main menu works: its links are plain links', async ({ page, homePage }) => {
    await homePage.goto()
    await homePage.header.dealsLink.click()

    await expect(page).toHaveURL('/deals')
  })

  test('JS-only controls are not shown at all (no dead buttons)', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.product('Classic Duck').quickViewButton).toBeHidden()
  })

  test('the JS-only deals page explains itself and links to the products', async ({ dealsPage, homePage }) => {
    await dealsPage.goto()
    await expect(dealsPage.jsFallback).toBeVisible()
    await dealsPage.allProductsLink.click()
    await expect(homePage.heading).toHaveText('Rubber ducks for testers')
  })
})
