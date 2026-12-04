import { test, expect } from '@fixtures'

test.describe('Product page', () => {
  test('a product card leads to the product page', async ({ page, homePage, productPage }) => {
    await homePage.goto()
    await homePage.product('Debug Duck').root.getByRole('link', { name: 'Debug Duck' }).click()

    await expect(page).toHaveURL('/products/debug')
    await expect(productPage.heading).toHaveText('Debug Duck')
    await expect(productPage.price).toHaveText('$14.50')
    await expect(productPage.stock).toHaveText('Only 3 left')
    // The last breadcrumb is the current page, and says so to screen readers
    await expect(productPage.breadcrumbs.getByRole('link', { name: 'Debug Duck' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  test('the quantity picked on the page goes to the cart', async ({ productPage }) => {
    await productPage.goto('classic')
    await productPage.addToCart(3)

    await expect(productPage.status).toHaveText('Added 3 × Classic Duck to your cart')
    // The message alone proves nothing (see cart-noop): the cart itself must hold 3
    await expect(productPage.header.cartCount).toHaveText('3')
  })

  test('a quantity outside 1 to 99 is refused', async ({ request }) => {
    for (const quantity of ['0', '100', '2.5']) {
      const response = await request.post('/cart/add', {
        form: { productId: 'classic', quantity, returnTo: 'product' },
        maxRedirects: 0,
      })
      expect(response.status(), `quantity ${quantity}`).toBe(400)
    }
  })

  test('an unknown product gets a 404 page, not a crash', async ({ page }) => {
    const response = await page.goto('/products/no-such-duck')

    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product not found')
  })
})
