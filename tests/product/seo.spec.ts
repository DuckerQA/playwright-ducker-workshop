import { test, expect } from '@fixtures'
import { ProductJsonLd } from '@api/schemas'

// The rating summary structured data should carry for the reviews shown on the page (none: no summary)
function ratingFor(ratings: number[]) {
  if (!ratings.length) return undefined
  const average = Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
  return { ratingValue: average, reviewCount: ratings.length }
}

// Search engines and link previews read the <head>, not the page. It has to say the same thing.
test.describe('Product page metadata', () => {
  test('title, description, canonical URL and structured data match the page', async ({
    page,
    productPage,
    shopApi,
  }) => {
    for (const product of await shopApi.products()) {
      await test.step(product.name, async () => {
        await page.goto(`/products/${product.id}`)

        await expect(page).toHaveTitle(`${product.name} - Ducker Shop`)
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', product.description)
        // Absolute URLs: Open Graph requires them, and a relative canonical is discouraged
        const origin = new URL(page.url()).origin
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${origin}/products/${product.id}`)
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          'content',
          new RegExp(`^${origin}/img/`),
        )

        const raw: unknown = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '')
        const jsonLd = ProductJsonLd.parse(raw)
        expect(jsonLd).toMatchObject({ sku: product.id, name: product.name, description: product.description })
        // The price a shopper sees in search results must be the price on the page, to the cent
        expect(Number(jsonLd.offers.price)).toBe(product.price)
        expect(jsonLd.offers.priceCurrency).toBe('USD')
        expect(jsonLd.image).toMatch(new RegExp(`^${origin}/img/${product.id}\\.`))

        // Compare with the reviews rendered in the same response: other tests may add reviews meanwhile
        const ratings = (await productPage.reviewItems.getByText(/^Rated \d+ out of 5$/).allTextContents()).map(
          (text) => Number(text.replace(/\D+/g, ' ').trim().split(' ')[0]),
        )
        expect(jsonLd.aggregateRating).toEqual(ratingFor(ratings))
      })
    }
  })
})
