import { test, expect } from '@fixtures'

// Chromium only (CDP): this file is not tagged @cross, so it runs only in the chromium project.
const deficiencies = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia', 'blurredVision'] as const

test.describe('Vision deficiencies', { tag: '@a11y' }, () => {
  test('registration errors stay understandable under every simulated deficiency', async ({
    page,
    registerPage,
  }, testInfo) => {
    await registerPage.goto()
    await registerPage.register({ email: 'not-an-email', name: '', password: 'short' })
    const cdp = await page.context().newCDPSession(page)

    for (const type of deficiencies) {
      await cdp.send('Emulation.setEmulatedVisionDeficiency', { type })
      // Evidence for a human reviewer, attached to the HTML report
      await testInfo.attach(`register-errors-${type}`, { body: await page.screenshot(), contentType: 'image/png' })
      // What a colour-blind user relies on: the words, not the red
      await expect(registerPage.email, type).toHaveAccessibleDescription('Must be a valid email address')
    }
    await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' })
  })
})
