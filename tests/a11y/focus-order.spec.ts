import { test, expect } from '@fixtures'

// macOS WebKit tabs only through form fields by default (like Safari): Alt+Tab reaches buttons and links too
const tabKeyFor = (browserName: string) =>
  browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'

test.describe('Focus order (2.4.3)', { tag: '@a11y' }, () => {
  test('Tab follows the visual reading order from the top of the page', async ({ page, homePage }) => {
    await homePage.goto()
    const stops: string[] = []
    for (let i = 0; i < 9; i++) {
      await page.keyboard.press('Tab')
      stops.push(await page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
    }

    expect(stops).toEqual([
      'Skip to content',
      'Ducker Shop',
      'Products',
      'Deals',
      'Cart 0',
      'Log in',
      'EN, change language',
      'Classic Duck',
      'Add to cart',
    ])
  })

  test(
    'the registration form is tabbed through top to bottom',
    { tag: '@cross' },
    async ({ page, browserName, registerPage }) => {
      await registerPage.goto()
      const tab = tabKeyFor(browserName)
      // focus() starts inside the form: this checks the order within it, not the way in (the test above tabs
      // from the top of the page). Every press is checked - no Tab after the last field that nobody looks at.
      await registerPage.email.focus()
      await expect(registerPage.email).toBeFocused()

      // A constant list in the order the fields are drawn, the submit button last
      for (const field of [registerPage.name, registerPage.password, registerPage.submit]) {
        await page.keyboard.press(tab)
        await expect(field).toBeFocused()
      }
    },
  )

  test('product cards are laid out in DOM order (CSS does not reorder them)', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.productCards).toHaveCount(6)

    const boxes = await Promise.all((await homePage.productCards.all()).map((card) => card.boundingBox()))
    // Reading order as one number per card: row first, then column
    const positions = boxes.map((box) => Math.round(box!.y) * 10_000 + Math.round(box!.x))

    expect(positions, 'cards in DOM order should also be in visual order').toEqual([...positions].sort((a, b) => a - b))
  })
})
