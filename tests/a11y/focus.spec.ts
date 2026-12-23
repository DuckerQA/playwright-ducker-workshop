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

    test('focus moves into the dialog, and Tab walks its controls and wraps without leaving it', async ({
      page,
      homePage,
    }) => {
      const { quickView } = homePage
      await expect(quickView.closeButton).toBeFocused()

      // "Focus stays inside" is not enough: a dialog that swallows Tab keeps focus inside too, on one button.
      // Each press must land on the next control - past the last one back to the first, in both directions.
      const steps = [
        ['Tab', quickView.addToCartButton],
        ['Tab', quickView.closeButton],
        ['Shift+Tab', quickView.addToCartButton],
        ['Shift+Tab', quickView.closeButton],
      ] as const
      for (const [key, next] of steps) {
        await page.keyboard.press(key)
        await expect(next, `after ${key}`).toBeFocused()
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
    // Style and width alone pass a transparent outline (focus-outline-transparent): the colour is part of "visible"
    await expect(button).toHaveCSS('outline-color', 'rgb(33, 86, 217)')
  })

  test('every interactive element on the home page has an outline or box-shadow while focused (heuristic)', async ({
    page,
    homePage,
  }) => {
    await homePage.goto()

    // Skip hidden inputs and invisible elements: they can't take focus
    const interactive = page
      .locator('button, a[href], input:not([type="hidden"]), select, textarea')
      .filter({ visible: true })
    // all() doesn't wait: without this, a page that hasn't rendered yet loops zero times and passes
    await expect(interactive).not.toHaveCount(0)

    for (const element of await interactive.all()) {
      await element.focus()
      // Outline or box-shadow, read from the element's own style. (getComputedStyle(el, ':focus-visible') is
      // invalid and returns empty values that always pass.) A heuristic, not proof of a visible indicator: a
      // transparent or 0px outline and a permanent decorative shadow pass, a border, background or pseudo-element
      // indicator fails. The shop's buttons always have a box-shadow, so their outline has its own test above.
      const hasVisibleFocus = await element.evaluate((el) => {
        const style = window.getComputedStyle(el)
        return style.outlineStyle !== 'none' || style.boxShadow !== 'none'
      })
      const label = (await element.getAttribute('aria-label')) ?? (await element.textContent())

      expect.soft(hasVisibleFocus, `Element "${label?.trim()}" has no visible focus indicator`).toBe(true)
    }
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
