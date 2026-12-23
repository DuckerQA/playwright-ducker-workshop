import { test, expect } from '@fixtures'

// Every page the sitemap must list, in page order, with the answer a guest gets. Written out per path: "a 303 is
// fine" for every path would let a public page that suddenly redirects (or a protected one that stopped asking for
// a login) pass, and a list read from the page itself would not notice a page that dropped out of it.
const pages: [path: string, expected: { status: number; location?: string }][] = [
  ['/', { status: 200 }],
  ['/products/classic', { status: 200 }],
  ['/products/debug', { status: 200 }],
  ['/products/pirate', { status: 200 }],
  ['/products/astronaut', { status: 200 }],
  ['/products/flaky', { status: 200 }],
  ['/products/hotfix', { status: 200 }],
  ['/cart', { status: 200 }],
  // Behind a login: a guest is sent to log in, and comes back afterwards
  ['/checkout', { status: 303, location: '/login?next=%2Fcheckout' }],
  ['/wishlist', { status: 200 }],
  ['/deals', { status: 200 }],
  ['/pickup', { status: 200 }],
  ['/login', { status: 200 }],
  ['/register', { status: 200 }],
  ['/account', { status: 303, location: '/login?next=%2Faccount' }],
  ['/admin/users', { status: 303, location: '/login?next=%2Fadmin%2Fusers' }],
  // The ops page asks for HTTP Basic auth
  ['/internal/status', { status: 401 }],
  ['/careers/salary/gb/engineer', { status: 200 }],
  ['/offline', { status: 200 }],
  ['/api/health', { status: 200 }],
  ['/api/products', { status: 200 }],
]

// Active accounts without 2FA: they log in with the password alone
const passwordOnlyAccounts = ['user@ducker.shop', 'editor@ducker.shop', 'jane@test.com']

test.describe('Sitemap', () => {
  test('lists every page', async ({ sitemapPage }) => {
    await sitemapPage.goto()
    expect(await sitemapPage.internalPaths()).toEqual(pages.map(([path]) => path))
  })

  for (const [path, expected] of pages) {
    test(`${path} answers ${expected.status}`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 })
      expect(response.status()).toBe(expected.status)
      expect(response.headers()['location']).toBe(expected.location)
    })
  }

  test('the listed test accounts can log in', async ({ sitemapPage, newApiContext }) => {
    await sitemapPage.goto()
    const rows = sitemapPage.passwordOnlyAccounts()
    await expect(rows).toHaveCount(passwordOnlyAccounts.length)
    const listed = await Promise.all((await rows.all()).map((row) => sitemapPage.credentials(row)))
    expect(listed.map(({ email }) => email)).toEqual(passwordOnlyAccounts)

    const api = await newApiContext()
    for (const { email, password } of listed) {
      const response = await api.post('/api/auth/login', { data: { email, password } })
      expect.soft(response.status(), email).toBe(200)
    }
  })
})
