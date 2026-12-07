import { test, expect, type Locator } from '@fixtures'
import { contrastRatio } from '@utils/contrast'

// The text colour, and the first opaque background behind the element (walking up the tree).
// Hard-coding either one makes the test silently wrong after a redesign.
function colours(locator: Locator) {
  return locator.evaluate((el) => {
    const color = getComputedStyle(el).color
    let node: Element | null = el
    while (node) {
      const background = getComputedStyle(node).backgroundColor
      if (!/rgba\(.*,\s*0\)$|transparent/.test(background)) return { color, background }
      node = node.parentElement
    }
    return { color, background: 'rgb(255, 255, 255)' }
  })
}

test.describe('Colour contrast', { tag: '@a11y' }, () => {
  // The helper below computes every ratio in this file: prove it against values WCAG publishes
  test('the contrast helper agrees with known ratios', () => {
    expect(contrastRatio('rgb(0, 0, 0)', 'rgb(255, 255, 255)')).toBeCloseTo(21, 1)
    expect(contrastRatio('rgb(118, 118, 118)', 'rgb(255, 255, 255)')).toBeCloseTo(4.54, 2)
    expect(contrastRatio('rgb(255, 255, 255)', 'rgb(255, 255, 255)')).toBe(1)
  })

  test('AAA (1.4.6): product descriptions reach 7:1', async ({ homePage }) => {
    await homePage.goto()
    const description = homePage.product('Debug Duck').root.getByText('Listens while you explain the bug.')
    const { color, background } = await colours(description)

    expect(contrastRatio(color, background), `${color} on ${background}`).toBeGreaterThanOrEqual(7)
  })

  // axe checks the resting state only. Hover, focus and active states need their own check.
  test('AA on hover: buttons keep 4.5:1 when the pointer is over them', async ({ homePage }) => {
    await homePage.goto()
    const button = homePage.product('Classic Duck').addToCartButton
    const resting = await colours(button)

    await button.hover()
    await expect(button).not.toHaveCSS('background-color', resting.background)
    // Measure the end state. Mid-transition colours sit between dark and light and can pass
    // by accident, so retrying until "good enough" would let a bad hover colour through.
    await button.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
    const hovered = await colours(button)
    expect(
      contrastRatio(hovered.color, hovered.background),
      `hover: ${hovered.color} on ${hovered.background}`,
    ).toBeGreaterThanOrEqual(4.5)
  })
})
