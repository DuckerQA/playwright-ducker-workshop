import { declinedCards, discountCodes, internalCredentials, products, seedUsers } from '../data.ts'
import { esc, layout, type ViewContext } from './layout.ts'

type Entry = [path: string, what: string]

// Every page of the shop. tests/smoke/sitemap.spec.ts follows each link, so this list can't go stale quietly.
const sections: { title: string; entries: Entry[] }[] = [
  {
    title: 'Shop',
    entries: [
      ['/', 'Home: all ducks, quick view, promo bar'],
      ...products.map((p): Entry => [`/products/${p.id}`, `Product page: ${p.name}`]),
      ['/cart', 'Cart'],
      ['/checkout', 'Checkout (log in first)'],
      ['/wishlist', 'Wishlist, kept in this browser (IndexedDB)'],
      ['/deals', 'Deals: client-rendered, flash-sale countdown, live stock over WebSocket'],
      ['/pickup', 'Pickup points: map, geolocation, city picker'],
    ],
  },
  {
    title: 'Account',
    entries: [
      ['/login', 'Log in (the admin needs a 2FA code)'],
      ['/register', 'Create an account'],
      ['/account', 'Account: orders, total spent, CSV/PDF exports (log in first)'],
    ],
  },
  {
    title: 'Admin and internal',
    entries: [
      ['/admin/users', 'Users table: filter, change role, delete (admin, editor)'],
      ['/internal/status', 'Ops status page (HTTP Basic auth)'],
    ],
  },
  {
    title: 'Other',
    entries: [
      ['/careers/salary/gb/engineer', 'Salary band per country and role'],
      ['/offline', 'What the service worker shows without a connection'],
      ['/api/health', 'API health check (JSON)'],
      ['/api/products', 'Products API (JSON)'],
    ],
  },
]

const totpSecret = seedUsers.find((u) => u.totpSecret)?.totpSecret ?? ''

export function sitemapPage(ctx: ViewContext) {
  const lists = sections
    .map(
      (s) => `<section aria-labelledby="sitemap-${s.title.toLowerCase().replace(/\W+/g, '-')}">
      <h2 id="sitemap-${s.title.toLowerCase().replace(/\W+/g, '-')}">${esc(s.title)}</h2>
      <ul class="sitemap-list">${s.entries.map(([path, what]) => `<li><a href="${path}">${esc(path)}</a> <span>${esc(what)}</span></li>`).join('')}</ul>
    </section>`,
    )
    .join('\n    ')
  const accounts = seedUsers
    .map(
      (u) =>
        `<tr><td><code>${esc(u.email)}</code></td><td><code>${esc(u.password)}</code></td><td>${u.role}</td><td>${u.status}${u.totpSecret ? ', 2FA' : ''}</td></tr>`,
    )
    .join('')
  return layout(
    ctx,
    'All pages and test accounts',
    `    <h1>All pages and test accounts</h1>
    <p class="lede">Everything in Ducker Shop, and the demo data to test it with. The passwords are public on purpose: this is a practice shop.</p>
    ${lists}
    <section aria-labelledby="sitemap-accounts">
      <h2 id="sitemap-accounts">Test accounts</h2>
      <div class="table-wrap">
        <table>
          <caption class="visually-hidden">Demo accounts</caption>
          <thead><tr><th scope="col">Email</th><th scope="col">Password</th><th scope="col">Role</th><th scope="col">Status</th></tr></thead>
          <tbody>${accounts}</tbody>
        </table>
      </div>
      <p>The admin logs in with a 2FA code: add the secret <code>${esc(totpSecret)}</code> to an authenticator app.
      Ops page: <code>${esc(internalCredentials.username)}</code> / <code>${esc(internalCredentials.password)}</code> (HTTP Basic auth).</p>
    </section>
    <section aria-labelledby="sitemap-payments">
      <h2 id="sitemap-payments">Cards and codes</h2>
      <ul class="sitemap-list">
        <li><code>4242 4242 4242 4242</code> <span>approved</span></li>
        ${Object.entries(declinedCards)
          .map(
            ([card, code]) =>
              `<li><code>${card.replace(/(\d{4})(?=\d)/g, '$1 ')}</code> <span>${esc(code.replace(/_/g, ' '))}</span></li>`,
          )
          .join('\n        ')}
        ${Object.keys(discountCodes)
          .map(
            (code) =>
              `<li><code>${esc(code)}</code> <span>discount code, ${discountCodes[code]! * 100}% off the subtotal</span></li>`,
          )
          .join('\n        ')}
      </ul>
    </section>`,
  )
}
