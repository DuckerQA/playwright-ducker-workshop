import { test, expect, env } from '@fixtures'

test.describe('HTTP Basic auth', () => {
  test('the internal page rejects requests without credentials', async ({ request }) => {
    const response = await request.get('/internal/status')
    expect(response.status()).toBe(401)
    expect(response.headers()['www-authenticate']).toContain('Basic')
  })

  test.describe('with httpCredentials', () => {
    // Sent only to our origin, never to third parties
    test.use({ httpCredentials: { ...env.basicAuth, origin: new URL(env.baseURL).origin } })

    test('the browser gets past the login dialog', async ({ page }) => {
      await page.goto('/internal/status')
      await expect(page.getByRole('heading', { name: 'Internal status' })).toBeVisible()
    })
  })
})
