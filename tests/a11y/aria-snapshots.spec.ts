import { test, expect } from '@fixtures'

// The accessibility tree is what a screen reader gets. Snapshots catch silent changes to it:
// a renamed link, a lost label, a heading level that changed.
test.describe('Accessibility tree snapshots', { tag: '@a11y' }, () => {
  test('main navigation', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.nav).toMatchAriaSnapshot(`
      - navigation "Main":
        - link "Products"
        - link "Deals"
        - link /^Cart \\d+$/
        - link "Log in"
    `)
  })

  test('a product card', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.product('Classic Duck').root).toMatchAriaSnapshot(`
      - article "Classic Duck":
        - img "Classic Duck"
        - heading "Classic Duck" [level=2]
        - paragraph: The original rubber duck.
        - paragraph: /\\$\\d+\\.\\d{2}/
        - button "Add to cart"
        - button "Quick view Classic Duck"
    `)
  })

  test('the login form', async ({ page, loginPage }) => {
    await loginPage.goto()
    await expect(page.getByRole('main')).toMatchAriaSnapshot(`
      - heading "Log in" [level=1]
      - textbox "Email"
      - textbox "Password"
      - button "Log in"
    `)
  })
})
