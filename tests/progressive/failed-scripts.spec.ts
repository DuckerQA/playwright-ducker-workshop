import { test, expect } from '@fixtures'
import { TEST_CARDS } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

// JavaScript switched off and JavaScript that never arrived are different failures. Here JS is on, inline scripts
// run, and every script file the page asks for fails to download: a CDN outage, a blocked bundle. A <noscript>
// fallback doesn't help this user; HTML that works on its own does. (Service workers are blocked in the config,
// so the routes see every request.)
test.describe('When the scripts fail to load', () => {
  let blocked: string[] = []

  test.beforeEach(async ({ page }) => {
    blocked = []
    await page.route(
      (url) => url.pathname.endsWith('.js'),
      async (route) => {
        blocked.push(new URL(route.request().url()).pathname)
        await route.abort()
      },
    )
  })

  test('a customer can still buy a duck', async ({ customer: _customer, homePage, checkoutPage, orderPage }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn',
      address: '1 Pond St',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })
    await checkoutPage.pay(TEST_CARDS.approved)

    await expect(orderPage.heading).toHaveText('Order confirmed')
    // The order itself, not just the heading: half-initialised scripts could leave the wrong items or total
    await expect(orderPage.total).toHaveText('$14.98')
    // Proof the experiment hit the script that matters: checkout.js, not just analytics
    expect(blocked, 'blocked scripts').toContain('/checkout.js')
  })
})
