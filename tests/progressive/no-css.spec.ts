import { test, expect } from '@fixtures'

test.describe('Without CSS', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/*.css', (route) => route.abort())
  })

  test('content is still in a sensible order and usable', async ({ page, homePage }) => {
    await homePage.goto()

    // Unstyled, the DOM order is the reading order
    await expect(page.getByRole('main')).toMatchAriaSnapshot(`
      - heading "Rubber ducks for testers" [level=1]
      - region "Products":
        - article "Classic Duck"
        - article "Debug Duck"
        - article "Pirate Duck"
        - article "Astronaut Duck"
        - article "Flaky Duck"
        - article "Hotfix Duck"
    `)
    await homePage.product('Pirate Duck').addToCart()
    await expect(homePage.header.cartCount).toHaveText('1')
  })
})
