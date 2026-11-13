import { test, expect } from '@fixtures'

test('product images have text alternatives', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveNoA11yViolations({ rules: ['image-alt'] })
})
