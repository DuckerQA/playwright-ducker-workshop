import { test, expect } from '@fixtures'

test.describe('Without CSS', () => {
  test('content is still in a sensible order and usable', async ({ page, homePage }) => {
    const blocked: string[] = []
    await page.route('**/*.css', (route) => {
      blocked.push(new URL(route.request().url()).pathname)
      return route.abort()
    })
    await homePage.goto()

    // The page really is unstyled: its stylesheet was requested and blocked...
    expect(blocked).toContain('/styles.css')
    // ...and the skip link, moved off-screen by styles.css, sits on screen at the top
    await expect(homePage.skipLink).toBeInViewport()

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
