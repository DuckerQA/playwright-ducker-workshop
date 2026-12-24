import { test, expect } from '@fixtures'

// Runs only in the `vision` project (playwright.config.ts): the emulation is CDP, so Chromium only, and the
// baselines are Linux screenshots (the CI image). Make or update them with
//   docker compose run --rm tests npx playwright test --project=vision [--update-snapshots]
// The emulation changes pixels, never the DOM: a screenshot per deficiency is the only thing to compare.
const visionDeficiencies = [
  'blurredVision',
  'reducedContrast',
  'protanopia',
  'deuteranopia',
  'tritanopia',
  'achromatopsia',
] as const

test.describe('Vision deficiencies', { tag: '@a11y' }, () => {
  for (const deficiency of visionDeficiencies) {
    test(`form error state matches baseline with ${deficiency}`, async ({ page, context, registerPage }) => {
      const session = await context.newCDPSession(page)
      await session.send('Emulation.setEmulatedVisionDeficiency', { type: deficiency })

      await registerPage.goto()
      await registerPage.submit.click()
      await expect(registerPage.errors).toContainText('Please fix the following:')

      await expect(page).toHaveScreenshot(`form-errors-${deficiency}.png`)
    })
  }
})
