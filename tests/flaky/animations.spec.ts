import { test, expect } from '@fixtures'

// @demo: shows page.addStyleTag killing CSS animations and transitions for a functional test.
// Not for visual tests: the config's toHaveScreenshot({ animations: 'disabled' }) handles those.
test.describe('Animations off', { tag: '@demo' }, () => {
  test('addStyleTag sets every animation and transition to 0s', async ({ page, homePage }) => {
    await homePage.goto()
    const logo = page.locator('.logo-mark').first()
    await expect(logo).toHaveCSS('transition-duration', '0.2s')

    await page.addStyleTag({
      content: `*, *::before, *::after {
        animation-duration: 0s !important;
        transition-duration: 0s !important;
      }`,
    })

    await expect(logo).toHaveCSS('transition-duration', '0s')
  })
})
