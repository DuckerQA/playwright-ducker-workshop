import { test, expect } from '@fixtures'

// Anything not listed here must answer 200 itself. Written out per path: "a 303 is fine" for every path would let a
// public page that suddenly redirects (or a protected one that stopped asking for a login) pass.
const notPlainPages: Record<string, { status: number; location?: string }> = {
  // Behind a login: a guest is sent to log in, and comes back afterwards
  '/checkout': { status: 303, location: '/login?next=%2Fcheckout' },
  '/account': { status: 303, location: '/login?next=%2Faccount' },
  '/admin/users': { status: 303, location: '/login?next=%2Fadmin%2Fusers' },
  // The ops page asks for HTTP Basic auth
  '/internal/status': { status: 401 },
}
const expectedFor = (path: string) => notPlainPages[path] ?? { status: 200 }

test.describe('Sitemap', () => {
  test('every page it lists exists', async ({ request, sitemapPage }) => {
    await sitemapPage.goto()
    const paths = await sitemapPage.internalPaths()
    expect(paths.length).toBeGreaterThan(15)

    for (const path of paths) {
      const response = await request.get(path, { maxRedirects: 0 })
      const expected = expectedFor(path)
      expect.soft(response.status(), path).toBe(expected.status)
      expect.soft(response.headers()['location'], `${path} redirects to`).toBe(expected.location)
    }
  })

  test('the listed test accounts can log in', async ({ page, playwright, sitemapPage }) => {
    await sitemapPage.goto()
    const active = sitemapPage.passwordOnlyAccounts()
    await expect(active).not.toHaveCount(0)

    for (const row of await active.all()) {
      const { email, password } = await sitemapPage.credentials(row)
      const api = await playwright.request.newContext({ baseURL: new URL(page.url()).origin })
      const response = await api.post('/api/auth/login', { data: { email, password } })
      expect.soft(response.status(), email).toBe(200)
      await api.dispose()
    }
  })
})
