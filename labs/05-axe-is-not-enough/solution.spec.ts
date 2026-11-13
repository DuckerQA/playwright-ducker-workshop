import { test, expect } from '@fixtures'

test('product images have text alternatives', async ({ page, homePage }) => {
  await page.goto('/')
  await expect(page).toHaveNoA11yViolations({ rules: ['image-alt'] })

  // axe: "is there an alt?" A human: "does it say what the image shows?"
  for (const name of ['Classic Duck', 'Debug Duck', 'Pirate Duck', 'Astronaut Duck']) {
    await expect(homePage.product(name).image).toHaveAccessibleName(name)
  }
})
