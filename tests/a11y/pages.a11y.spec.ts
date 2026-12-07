import { test, expect, authFile } from '@fixtures'

const publicPages: { name: string; path: string; exclude?: string[] }[] = [
  { name: 'home', path: '/' },
  { name: 'login', path: '/login' },
  { name: 'empty cart', path: '/cart' },
  { name: 'register', path: '/register' },
  { name: 'salary band', path: '/careers/salary/gb/engineer' },
  { name: 'product', path: '/products/debug' },
  { name: 'sitemap', path: '/sitemap' },
  // Map pins overlap at the zoom that shows every city (target-size, WCAG 2.5.8). The "equivalent" exception
  // applies: each pin's action is also a full-size button in the list. Pins are checked by tests/geo/pickup-map.spec.ts.
  { name: 'pickup points', path: '/pickup?city=waw', exclude: ['.leaflet-marker-icon'] },
]

test.describe('Accessibility scan (axe, WCAG 2.2 AA)', { tag: '@a11y' }, () => {
  for (const { name, path, exclude } of publicPages) {
    test(`${name} page has no detectable violations`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveNoA11yViolations({ exclude })
    })
  }

  test('checkout page has no detectable violations', async ({ customer: _customer, homePage, checkoutPage, page }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await checkoutPage.goto()
    // With an empty cart /checkout has no form: make sure the scan sees the page it is named after
    await expect(checkoutPage.placeOrderButton).toBeVisible()
    await expect(page).toHaveNoA11yViolations()
  })

  test('deals page (client-rendered) has no detectable violations once loaded', async ({ page, dealsPage }) => {
    await dealsPage.goto()
    await expect(dealsPage.status).toHaveText('4 deals')
    await expect(dealsPage.promo).toBeVisible()
    await expect(page).toHaveNoA11yViolations()
  })

  test('account page with dashboard and exports has no detectable violations', async ({
    page,
    customer: _customer,
  }) => {
    await page.goto('/account')
    await expect(page).toHaveNoA11yViolations()
  })

  test('open Quick view dialog has no detectable violations', async ({ page, homePage }) => {
    await homePage.goto()
    await homePage.product('Debug Duck').quickViewButton.click()
    await expect(homePage.quickView.root).toBeVisible()
    await expect(page).toHaveNoA11yViolations()
  })

  test.describe('as admin', () => {
    test.use({ storageState: authFile('admin') })

    test('users page has no detectable violations', async ({ page }) => {
      await page.goto('/admin/users')
      await expect(page).toHaveNoA11yViolations()
    })
  })
})
