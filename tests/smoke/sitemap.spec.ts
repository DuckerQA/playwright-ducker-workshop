import { test, expect } from '@fixtures'

test.describe('Sitemap', () => {
  test('every page it lists exists', async ({ page, request }) => {
    await page.goto('/sitemap')
    const paths = await page
      .getByRole('main')
      .getByRole('link')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')!).filter((href) => href.startsWith('/')))
    expect(paths.length).toBeGreaterThan(15)

    for (const path of paths) {
      // A page (200), a page behind a login (303 to /login) or the ops page asking for Basic auth (401).
      // Anything else (404, 5xx, a 403) means the list points at the wrong place.
      const response = await request.get(path, { maxRedirects: 0 })
      expect.soft([200, 303, 401], path).toContain(response.status())
    }
  })

  test('the listed test accounts can log in', async ({ page, playwright }) => {
    await page.goto('/sitemap')
    const rows = page.getByRole('table', { name: 'Demo accounts' }).getByRole('row')
    // Active accounts without 2FA log in with the password alone
    const active = rows.filter({ hasText: 'active' }).filter({ hasNotText: 'inactive' }).filter({ hasNotText: '2FA' })
    await expect(active).not.toHaveCount(0)

    for (const row of await active.all()) {
      const [email, password] = await row.getByRole('code').allTextContents()
      const api = await playwright.request.newContext({ baseURL: new URL(page.url()).origin })
      const response = await api.post('/api/auth/login', { data: { email, password } })
      expect.soft(response.status(), email).toBe(200)
      await api.dispose()
    }
  })
})
