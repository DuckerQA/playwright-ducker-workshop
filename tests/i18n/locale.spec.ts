import { test, expect } from '@fixtures'

// Same test, four languages: role locators stay, the strings come from the locale fixture
for (const locale of ['en-US', 'de-DE', 'es-ES', 'pl-PL']) {
  test.describe(`Shop in ${locale}`, () => {
    test.use({ locale })

    test('adding a product works with translated labels', async ({ homePage, strings }) => {
      await homePage.goto()
      await expect(homePage.heading).toHaveText(strings.heroTitle)

      await homePage.product('Classic Duck').addToCart()

      await expect(homePage.status).toHaveText(strings.added('Classic Duck'))
      await expect(homePage.header.cartCount).toHaveText('1')
    })
  })
}
