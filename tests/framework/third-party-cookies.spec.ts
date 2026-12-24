import { test, expect } from '@fixtures'

// @demo: proof for the cross-browser-playwright article's table. A payment iframe from another site sets its own
// cookie on one shop, then the same iframe is embedded on a second shop. Both values together tell the cookie
// policy apart: shared (the cookie follows the iframe), partitioned (one jar per top-level site: 'sid=1', then '')
// or blocked ('' on both). This is Playwright 1.65's browser builds with a default context, not branded browsers:
// Firefox's own default (Total Cookie Protection) partitions, Playwright's Firefox doesn't.
// All sites are fake (context.route), so nothing leaves the machine.
const SEEN_BY_IFRAME = {
  chromium: { onShopA: 'cookie=[sid=1]', onShopB: 'cookie=[sid=1]' },
  firefox: { onShopA: 'cookie=[sid=1]', onShopB: 'cookie=[sid=1]' },
  // A marker around the value: an empty <p> would also "show no cookie" if the iframe's script never ran
  webkit: { onShopA: 'cookie=[]', onShopB: 'cookie=[]' },
} as const

test(
  'a third-party iframe cookie is shared across sites in Chromium and Firefox, blocked in WebKit',
  { tag: ['@demo', '@cross', '@mobile'] },
  async ({ page, context, browserName }) => {
    // shop-a embeds the iframe with ?set (it writes the cookie), shop-b embeds it without (it only reads)
    await context.route('https://shop-a.test/', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<iframe src="https://pay.test/?set" title="Payment"></iframe>',
      }),
    )
    await context.route('https://shop-b.test/', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<iframe src="https://pay.test/" title="Payment"></iframe>' }),
    )
    await context.route('https://pay.test/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<p id="seen"></p><script>
          if (location.search === '?set') document.cookie = 'sid=1; Secure; SameSite=None'
          document.getElementById('seen').textContent = 'cookie=[' + document.cookie + ']'
        </script>`,
      }),
    )
    const seen = page.frameLocator('iframe[title="Payment"]').locator('#seen')

    await page.goto('https://shop-a.test/')
    await expect(seen).toHaveText(SEEN_BY_IFRAME[browserName].onShopA)

    await page.goto('https://shop-b.test/')
    await expect(seen).toHaveText(SEEN_BY_IFRAME[browserName].onShopB)
  },
)
