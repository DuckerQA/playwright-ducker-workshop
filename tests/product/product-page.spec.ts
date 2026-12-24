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

  test('clicking anywhere on a card, not only the name, opens the product page', async ({ page, homePage }) => {
    await homePage.goto()
    // The photo area, well away from the name: the whole card is the link ("stretched link")
    await homePage.product('Hotfix Duck').root.click({ position: { x: 40, y: 60 } })

    await expect(page).toHaveURL('/products/hotfix')
  })

  test('a deal card opens its product page too', async ({ page, dealsPage }) => {
    await dealsPage.goto()
    await dealsPage.deal('Pirate Duck').root.click({ position: { x: 40, y: 60 } })

    await expect(page).toHaveURL('/products/pirate')
  })

  test('the card link is one Tab stop, and the whole card shows the focus', async ({ page, homePage }) => {
    await homePage.goto()
    const card = homePage.product('Classic Duck')
    const link = card.root.getByRole('link', { name: 'Classic Duck' })
    await link.focus()
    // One step back must leave the card: a second stop before the link (a focusable card, a focusable
    // image) would keep focus inside it. Shift+Tab then Tab alone always comes back, so it proves nothing.
    await page.keyboard.press('Shift+Tab')
    await expect(card.focusWithin).toHaveCount(0)
    await page.keyboard.press('Tab')

    await expect(link).toBeFocused()
    await expect(card.root).toHaveCSS('outline-style', 'solid')
  })

  test("the photo is this product's photo", async ({ page, productPage }) => {
    await productPage.goto('debug')

    // getByAltText finds the image by what it says it shows; the src says what it actually shows
    await expect(page.getByAltText('Debug Duck')).toHaveAttribute('src', '/img/debug')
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
