import { test, expect } from '@fixtures'

test.describe('Home page', () => {
  test('lists every duck with its price', { tag: ['@smoke', '@cross'] }, async ({ homePage }) => {
    await homePage.goto()

    // Written out: expected values taken from the same store that renders the page would agree with any bug in it
    await expect(homePage.productCards.getByRole('heading')).toHaveText([
      'Classic Duck',
      'Debug Duck',
      'Pirate Duck',
      'Astronaut Duck',
      'Flaky Duck',
      'Hotfix Duck',
    ])
    await expect(homePage.productCards.locator('.price')).toHaveText([
      '$9.99',
      '$14.50',
      '$12.00',
      '$19.99',
      '$13.49',
      '$17.99',
    ])
  })
})
