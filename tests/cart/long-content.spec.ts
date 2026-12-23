import { test, expect } from '@fixtures'

// What does the cart do with an 80-character product name? No seeded product needed: put the worst-case
// string into the element and check the layout copes (the document-design-mode trick, done by a test).
test('a long product name in the cart is cut with an ellipsis', async ({ homePage, cartPage }) => {
  await homePage.goto()
  await homePage.product('Classic Duck').addToCart()
  await cartPage.goto()

  // Not found by name: the name is what the test is about to replace. One duck in the cart, one title.
  const title = cartPage.items.getByTestId('product-title')
  await expect(title).toHaveText('Classic Duck')
  // textContent replaces the element's children with plain text: fine here, the title is a text-only <span>.
  // On an element with an icon or a badge inside, it would delete them and test a layout the app never shows.
  await title.evaluate((el) => {
    el.textContent = 'A'.repeat(80)
  })

  // The text really overflows its box (otherwise there is nothing to cut)...
  expect(
    await title.evaluate((el) => el.scrollWidth > el.clientWidth),
    'the name should overflow at 80 characters',
  ).toBe(true)
  // ...and the cut ends with "…", not mid-letter. text-overflow alone is not enough: with overflow: visible it still
  // reads "ellipsis" and the text simply spills out. These are the CSS prerequisites; only a screenshot shows the "…".
  await expect(title).toHaveCSS('text-overflow', 'ellipsis')
  // Any non-visible overflow (hidden, clip...) lets the ellipsis render: don't pin one of them
  await expect(title).not.toHaveCSS('overflow-x', 'visible')
  // One line: without nowrap the name wraps instead of being cut
  await expect(title).toHaveCSS('white-space', 'nowrap')
})
