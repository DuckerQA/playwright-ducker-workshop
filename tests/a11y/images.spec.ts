import { test, expect } from '@fixtures'

const FILE_NAME = /\.(png|jpe?g|gif|svg|webp|avif)$/i
const GENERIC = /^(image|img|photo|picture|graphic|icon)$/i

test.describe('Image alternatives (WCAG 1.1.1)', { tag: '@a11y' }, () => {
  // axe (the full scan in pages.a11y.spec.ts) is satisfied by alt="debug.webp". A human is not: check what the alt says.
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

  // Images rendered late by JavaScript (deals come from the API) are exactly the ones a page-load audit misses
  test('every image has an alt or is marked decorative, including late ones', async ({ page, dealsPage }) => {
    await dealsPage.goto()
    // Wait for the content being audited: the deal cards with their photos
    await expect(dealsPage.status).toHaveText('4 deals')

    // No alt and no other accessible name, and not marked decorative
    const unnamedImages = page.locator(
      'img:not([alt]):not([aria-label]):not([aria-labelledby]):not([title])' +
        ':not([aria-hidden="true"]):not([role="presentation"]):not([role="none"])',
    )
    // Retries, and on failure the diff lists the src of every offender
    await expect
      .poll(() => unnamedImages.evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src)), {
        message: 'Images with no alt (or other accessible name)',
      })
      .toEqual([])
  })
})
