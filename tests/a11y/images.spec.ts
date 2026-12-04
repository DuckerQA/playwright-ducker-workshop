import { test, expect } from '@fixtures'

const FILE_NAME = /\.(png|jpe?g|gif|svg|webp|avif)$/i
const GENERIC = /^(image|img|photo|picture|graphic|icon)$/i

test.describe('Image alternatives (WCAG 1.1.1)', { tag: '@a11y' }, () => {
  test('axe image-alt: every image has an alt attribute', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveNoA11yViolations({ rules: ['image-alt'] })
  })

  // axe is satisfied by alt="debug.webp". A human is not: check what the alt actually says.
  test('alt texts describe the product, not the file', async ({ homePage }) => {
    await homePage.goto()
    const images = homePage.productCards.getByRole('img')
    // locator.all() does not wait: make sure the images are there first
    await expect(images).toHaveCount(6)

    for (const image of await images.all()) {
      const alt = (await image.getAttribute('alt')) ?? ''
      expect.soft(alt, 'alt is a file name').not.toMatch(FILE_NAME)
      expect.soft(alt, 'alt is a generic word').not.toMatch(GENERIC)
    }
    // Each image is named after its card's product
    for (const name of ['Classic Duck', 'Debug Duck', 'Pirate Duck', 'Astronaut Duck', 'Flaky Duck', 'Hotfix Duck']) {
      await expect(homePage.product(name).image).toHaveAccessibleName(name)
    }
  })
})
