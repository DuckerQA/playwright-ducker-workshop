import { test, expect } from '@fixtures'

// @demo: proof for the modular-architecture article. Every product card on the home page has its own
// "Add to cart" button: a page-wide locator matches all of them, the same locator inside one card matches one.
test.describe('Component scope', { tag: '@demo' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto()
  })

  test('a page-wide "Add to cart" is ambiguous: strict mode refuses to click it', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Add to cart' }).click({ timeout: 1_000 })).rejects.toThrow(
      /strict mode violation: getByRole\('button', \{ name: 'Add to cart' \}\) resolved to \d+ elements/,
    )
  })

  test('inside one card it is one button', async ({ homePage }) => {
    await expect(homePage.product('Debug Duck').addToCartButton).toHaveCount(1)
  })
})
