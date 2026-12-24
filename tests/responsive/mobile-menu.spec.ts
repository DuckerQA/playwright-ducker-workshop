import { test, expect } from '@fixtures'

test.describe('Mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the menu opens, its links work, and the cart stays one tap away', async ({ page, homePage }) => {
    const { header } = homePage
    await homePage.goto()

    // Closed: the links are out of the way, the cart is not
    await expect(header.menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(header.dealsLink).toBeHidden()
    await expect(header.cartLink).toBeVisible()

    await header.menuButton.click()
    await expect(header.menuButton).toHaveAttribute('aria-expanded', 'true')
    await header.dealsLink.click()

    await expect(page).toHaveURL('/deals')
  })

  test('Escape closes the menu and gives focus back to the toggle', async ({ homePage }) => {
    const { header } = homePage
    await homePage.goto()
    await header.menuButton.click()
    await expect(header.dealsLink).toBeVisible()

    await header.dealsLink.press('Escape')

    await expect(header.dealsLink).toBeHidden()
    await expect(header.menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(header.menuButton).toBeFocused()
  })
})

// A phone preset (devices['Pixel 7']: touch, isMobile), not a narrow window: CSS for touch screens only applies here
test('on a phone the cart link stays in the header', { tag: '@phone-only' }, async ({ homePage }) => {
  const { header } = homePage
  await homePage.goto()

  await expect(header.menuButton).toHaveAttribute('aria-expanded', 'false')
  await expect(header.cartLink).toBeVisible()
})

test('on a desktop screen the links are shown and there is no menu toggle', async ({ homePage }) => {
  const { header } = homePage
  await homePage.goto()

  await expect(header.dealsLink).toBeVisible()
  await expect(header.menuButton).toBeHidden()
})
