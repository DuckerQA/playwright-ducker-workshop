import { test, expect } from '@fixtures'

// The HTML layer has to carry the page on its own: real labels and a sane heading outline.
// Both checks run with JS on: they read the markup, they don't need it to be the only layer.
test.describe('Markup without the CSS and JS layers', () => {
  test('every registration field has a visible label that stays there once filled', async ({ page, registerPage }) => {
    await registerPage.goto()

    // The fields this form must have, by the label a sighted user reads. An accessible name isn't enough:
    // aria-label, or the placeholder axe accepts, names the field but leaves nothing on screen once it's filled.
    const fields = [
      ['Email', 'qa@ducker.test'],
      ['Full name', 'Quinn Tester'],
      ['Password', 'pw-not-a-real-password'],
    ] as const
    for (const [label, value] of fields) {
      const field = page.getByLabel(label, { exact: true })
      await field.fill(value)
      const visibleLabel = page.locator(`label[for="${await field.getAttribute('id')}"]`)
      await expect(visibleLabel, `the "${label}" label is on screen after filling the field`).toBeVisible()
      await expect(visibleLabel).toHaveText(label)
    }
  })

  // A house convention (one H1, first in the outline), not a WCAG requirement
  test('the home page outline starts with its one H1', async ({ page, homePage }) => {
    await homePage.goto()

    const headings = page.getByRole('heading')
    await expect(headings).not.toHaveCount(0)
    // Full reading order is a human call: attach the heading list to the report for one
    await test.info().attach('heading-order.txt', { body: (await headings.allTextContents()).join('\n') })

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(headings.first()).toHaveJSProperty('tagName', 'H1')
  })
})
