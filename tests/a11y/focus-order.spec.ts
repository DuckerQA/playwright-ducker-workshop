import { test, expect } from '@fixtures'

test.describe('Focus order (2.4.3)', { tag: '@a11y' }, () => {
  test('Tab follows the visual reading order from the top of the page', async ({ page, homePage }) => {
    await homePage.goto()
    const stops: string[] = []
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      stops.push(await page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
    }

    expect(stops).toEqual([
      'Skip to content',
      'Ducker Shop',
      'Products',
      'Deals',
      'Cart 0',
      'Log in',
      'Add to cart',
      'Quick view Classic Duck',
    ])
  })

  test('product cards are laid out in DOM order (CSS does not reorder them)', async ({ homePage }) => {
    await homePage.goto()
    await expect(homePage.productCards).toHaveCount(4)

    const boxes = await Promise.all((await homePage.productCards.all()).map((card) => card.boundingBox()))
    // Reading order as one number per card: row first, then column
    const positions = boxes.map((box) => Math.round(box!.y) * 10_000 + Math.round(box!.x))

    expect(positions, 'cards in DOM order should also be in visual order').toEqual([...positions].sort((a, b) => a - b))
  })
})
