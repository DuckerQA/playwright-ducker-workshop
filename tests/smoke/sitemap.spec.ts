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
      // Pages behind a login redirect (303) and the ops page asks for Basic auth (401): both are fine.
      // A 404 or a 5xx means the list points at a page that is gone.
      const response = await request.get(path, { maxRedirects: 0 })
      expect.soft(response.status(), path).toBeLessThan(404)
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
