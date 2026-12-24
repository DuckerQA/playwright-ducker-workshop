import { test, expect } from '@fixtures'

// A page that scrolls sideways is the symptom of anything too wide (a fixed width from the design mock,
// a long word, a border that adds pixels). Check the root scrollWidth, and list the suspects in the message.
const viewports = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'laptop', width: 1280, height: 720 },
] as const

for (const viewport of viewports) {
  test.describe(`on a ${viewport.name} (${viewport.width}px)`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('the home page does not scroll horizontally', async ({ page, homePage }) => {
      await homePage.goto()

      const { scrollWidth, clientWidth, suspects } = await page.evaluate(() => {
        const root = document.documentElement
        const suspects = Array.from(document.querySelectorAll('*'))
          .filter((el) => el.getBoundingClientRect().right > root.clientWidth + 1)
          .map((el) => ({
            tag: el.tagName,
            id: el.id || '',
            class: el.getAttribute('class') ?? '', // className on an <svg> serializes to {}
            overflow: Math.round(el.getBoundingClientRect().right - root.clientWidth),
          }))
        return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, suspects }
      })

      // The real symptom is asserted; the suspects only say where to look
      expect(
        scrollWidth,
        `Page scrolls horizontally. Suspects: ${JSON.stringify(suspects, null, 2)}`,
      ).toBeLessThanOrEqual(clientWidth)
    })
  })
}
