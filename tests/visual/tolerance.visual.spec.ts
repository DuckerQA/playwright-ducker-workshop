import { test, expect } from '@fixtures'

// @demo: proof for the visual-regression-playwright article's tolerance claims. All four tests compare against
// the same baseline, made by the first one. Update it with that test alone:
//   docker compose run --rm tests sh -c "npm ci && npx playwright test --project=visual -g \"as approved\" --update-snapshots"
// A plain --update-snapshots would save a page without the button (or a darker one) as the baseline: update the
// other visual tests with --grep-invert @demo.
test.describe('Screenshot tolerance', { tag: ['@visual', '@demo'] }, () => {
  test.beforeEach(async ({ productPage }) => {
    await productPage.goto('debug')
  })

  test('the product page, as approved', async ({ page }) => {
    await expect(page).toHaveScreenshot('product-viewport.png')
  })

  test('maxDiffPixelRatio: 0.01 lets the Add to cart button disappear', async ({ page, productPage }) => {
    await productPage.addToCartButton.evaluate((button) => (button.style.visibility = 'hidden'))
    await expect(productPage.addToCartButton).toBeHidden()

    // The config's maxDiffPixels: 100 is switched off: with both set, the stricter one wins
    await expect(page).toHaveScreenshot('product-viewport.png', { maxDiffPixels: undefined, maxDiffPixelRatio: 0.01 })
  })

  test('maxDiffPixels: 100 does not', async ({ page, productPage }) => {
    await productPage.addToCartButton.evaluate((button) => (button.style.visibility = 'hidden'))
    await expect(productPage.addToCartButton).toBeHidden()

    await expect(expect(page).toHaveScreenshot('product-viewport.png')).rejects.toThrow(
      /\d+ pixels \(ratio [\d.]+ of all image pixels\) are different/,
    )
  })

  test('a page 3% darker is "the same" at the default threshold, not at threshold: 0', async ({ page }) => {
    await page.addStyleTag({ content: 'html { filter: brightness(0.97); }' })

    // threshold decides if one pixel counts as different (colour distance, default 0.2). Nearly every pixel changed a little,
    // and not one of them counts: even a budget of zero passes
    await expect(page).toHaveScreenshot('product-viewport.png', { maxDiffPixels: 0 })
    await expect(expect(page).toHaveScreenshot('product-viewport.png', { threshold: 0 })).rejects.toThrow(
      /pixels \(ratio [\d.]+ of all image pixels\) are different/,
    )
  })
})
