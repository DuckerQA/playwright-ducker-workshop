import { test, expect, env } from '@fixtures'

const ourHost = new URL(env.baseURL).hostname

test.describe('Third-party resilience', () => {
  test('deals work when every third-party request is blocked', async ({ page, dealsPage }) => {
    const blocked: string[] = []
    // Block whatever is not ours, like a user with an ad blocker or a vendor outage
    await page.route(
      (url) => url.hostname !== ourHost,
      async (route) => {
        blocked.push(route.request().url())
        await route.abort('blockedbyclient')
      },
    )

    await dealsPage.goto()

    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.chatButton).toHaveCount(0)
    expect(blocked, 'the chat widget should have been requested and blocked').toContainEqual(
      expect.stringContaining('/thirdparty/chat.js'),
    )
  })

  test('with third parties available, the chat widget shows up', async ({ dealsPage }) => {
    await dealsPage.goto()
    await expect(dealsPage.cards).toHaveCount(4)
    await expect(dealsPage.chatButton).toBeVisible()
  })
})
