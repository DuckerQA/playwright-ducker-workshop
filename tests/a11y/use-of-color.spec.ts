import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@fixtures'

// WCAG 1.4.1 Use of Color: colour may not be the only thing that carries the information
test.describe('Not by colour alone (1.4.1)', { tag: '@a11y' }, () => {
  test('form errors use more than color to indicate failure', async ({ page, registerPage }) => {
    await registerPage.goto()
    await registerPage.submit.click()

    // A red border alone sets no aria-invalid: an empty form marks all three fields
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(3)

    for (const field of [registerPage.email, registerPage.name, registerPage.password]) {
      // Resolves every id in aria-describedby and checks the message text is not empty
      await expect(field, 'Error conveyed by color only').toHaveAccessibleDescription(/\S/)

      // ...and that sighted users get it too. A screen-reader-only message passes the line above AND
      // toBeVisible() (its box is 1x1 px), while the screen still shows just red. One id per field here.
      const message = page.locator(`#${await field.getAttribute('aria-describedby')}`)
      await expect
        .poll(async () => (await message.boundingBox())?.height ?? 0, 'Error message is screen-reader-only')
        .toBeGreaterThan(1)
    }
  })

  test('page meets WCAG contrast and color-only link rules', async ({ page, homePage }) => {
    await homePage.goto()

    // withRules runs ONLY the rules listed: leave out link-in-text-block and the one 1.4.1 check axe has is off
    const results = await new AxeBuilder({ page }).withRules(['color-contrast', 'link-in-text-block']).analyze()

    expect(results.violations).toEqual([])
  })
})
