import { test, expect } from '@fixtures'

test.describe('Keyboard focus', { tag: '@a11y' }, () => {
  test.describe('Quick view dialog', () => {
    test.beforeEach(async ({ homePage }) => {
      await homePage.goto()
      // Keyboard, not mouse: focus the opener and press Enter
      await homePage.product('Debug Duck').quickViewButton.focus()
      await homePage.page.keyboard.press('Enter')
      await expect(homePage.quickView.title).toHaveText('Debug Duck')
    })

    test('focus moves into the dialog and Tab stays there (no escape to the page behind)', async ({
      page,
      homePage,
    }) => {
      const { quickView } = homePage
      await expect(quickView.closeButton).toBeFocused()

      // More presses than there are controls, in both directions
      for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key)
        await expect(quickView.focused, `focus left the dialog after ${key}`).toHaveCount(1)
      }
    })

    test('Escape closes it and focus returns to the button that opened it (2.4.3)', async ({ page, homePage }) => {
      await page.keyboard.press('Escape')

      await expect(homePage.quickView.root).toBeHidden()
      await expect(homePage.product('Debug Duck').quickViewButton).toBeFocused()
    })
  })

  test('focused buttons show a visible outline (2.4.7)', async ({ page, homePage }) => {
    await homePage.goto()
    const card = homePage.product('Classic Duck')
    const button = card.addToCartButton

    // Keyboard focus is what triggers :focus-visible: start on the product link and Tab once to the button.
    // (Pressing Tab inside toPass ties the number of presses to its retry timing, and breaks when the page grows.)
    await card.root.getByRole('link', { name: 'Classic Duck' }).focus()
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()

    await expect(button).toHaveCSS('outline-style', 'solid')
    await expect(button).toHaveCSS('outline-width', '3px')
  })

  test('a late promo banner does not steal focus from the search box', async ({ page, dealsPage }) => {
    await dealsPage.goto()
    await dealsPage.search.click()
    // Wait for the moment of danger itself
    await expect(dealsPage.promo).toBeVisible()
    await expect(dealsPage.search).toBeFocused()

    // Type like a user: page.keyboard types into whatever has focus.
    // locator.pressSequentially() / fill() would focus the search box first and hide the bug.
    await page.keyboard.type('Pirate')

    await expect(dealsPage.search).toBeFocused()
    await expect(dealsPage.search).toHaveValue('Pirate')
  })
})
