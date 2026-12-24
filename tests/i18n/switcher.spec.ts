import { test, expect } from '@fixtures'

// The header switcher saves the language in a cookie, so the choice has to survive the next page,
// not just the redirect right after the click
test('the language switcher keeps Spanish on the next page', async ({ page, homePage }) => {
  await homePage.goto()
  await homePage.header.languageMenu.click()
  await homePage.header.language('Español').click()
  await expect(homePage.heading).toHaveText('Patos de goma para testers')

  await page.goto('/cart')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
})
