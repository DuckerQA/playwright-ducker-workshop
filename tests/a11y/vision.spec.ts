import { test, expect } from '@fixtures'

// Chromium only (CDP): this file is not tagged @cross, so it runs only in the chromium project.
const deficiencies = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia', 'blurredVision'] as const

test.describe('Vision deficiencies', { tag: '@a11y' }, () => {
  test('each registration error is printed as text next to its field (screenshots per deficiency for review)', async ({
    page,
    registerPage,
  }, testInfo) => {
    await registerPage.goto()
    await registerPage.register({ email: 'not-an-email', name: '', password: 'short' })

    // A colour-blind user who sees the page can't rely on the red border or on aria-describedby
    // (form-errors.spec.ts): the words must be on screen, in the field's own group
    for (const [field, message] of [
      [registerPage.email, 'Must be a valid email address'],
      [registerPage.name, 'Is required'],
      [registerPage.password, 'Must have at least 8 characters'],
    ] as const) {
      await expect(registerPage.fieldMessage(field)).toHaveText(message)
      await expect(registerPage.fieldMessage(field)).toBeVisible()
    }

    // The emulation only changes pixels, never the DOM, so nothing here can be asserted per deficiency.
    // The screenshots are evidence for a human reviewer, attached to the HTML report.
    const cdp = await page.context().newCDPSession(page)
    for (const type of deficiencies) {
      await cdp.send('Emulation.setEmulatedVisionDeficiency', { type })
      await testInfo.attach(`register-errors-${type}`, { body: await page.screenshot(), contentType: 'image/png' })
    }
    await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' })
  })
})
