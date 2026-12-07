import { test, expect } from '@fixtures'
import { ProductJsonLd } from '@api/schemas'

// The expected values are written out, not computed: a test that recomputes the price or the average the way the
// app does passes when both are wrong.
const products = [
  { id: 'classic', name: 'Classic Duck', price: '9.99' },
  { id: 'debug', name: 'Debug Duck', price: '14.50' },
  { id: 'pirate', name: 'Pirate Duck', price: '12.00' },
  { id: 'astronaut', name: 'Astronaut Duck', price: '19.99' },
  { id: 'flaky', name: 'Flaky Duck', price: '13.49' },
  { id: 'hotfix', name: 'Hotfix Duck', price: '17.99' },
]

// Search engines and link previews read the <head>, not the page. It has to say the same thing.
test.describe('Product page metadata', () => {
  for (const { id, name, price } of products) {
    test(`${name}: title, description, canonical URL and structured data`, async ({ page }) => {
      await page.goto(`/products/${id}`)
      const origin = new URL(page.url()).origin

      await expect(page).toHaveTitle(`${name} - Ducker Shop`)
      // The preview text is the page's own one-line description
      const description = await page.getByRole('article').locator('.lede').textContent()
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description!)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${origin}/products/${id}`)
      // Absolute URLs: Open Graph requires them
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`^${origin}/img/`))

      const raw: unknown = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '')
      const jsonLd = ProductJsonLd.parse(raw)
      expect(jsonLd).toMatchObject({ sku: id, name, offers: { price, priceCurrency: 'USD' } })
      expect(jsonLd.image).toMatch(new RegExp(`^${origin}/img/${id}\\.`))
    })
  }

  // Only seeded reviews, and no test writes reviews for these two ducks: the rating is known in advance
  const ratings = [
    { id: 'debug', aggregateRating: { ratingValue: 4.5, reviewCount: 2 } },
    { id: 'flaky', aggregateRating: { ratingValue: 2, reviewCount: 1 } },
  ]
  for (const { id, aggregateRating } of ratings) {
    test(`${id}: the rating in the structured data is the reviews' average`, async ({ page }) => {
      await page.goto(`/products/${id}`)
      const raw: unknown = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '')
      expect(ProductJsonLd.parse(raw).aggregateRating).toEqual(aggregateRating)
    })
  }
})
