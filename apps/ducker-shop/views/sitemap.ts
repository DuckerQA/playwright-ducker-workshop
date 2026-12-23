import { declinedCards, discountCodes, internalCredentials, products, seedUsers } from '../data.ts'
import { translateText, type Phrase } from '../i18n.ts'
import { esc, layout, type ViewContext } from './layout.ts'

// The description is an English phrase; vars fill its {placeholders}
type Entry = [path: string, what: Phrase, vars?: Record<string, string>]

// Every page of the shop. tests/smoke/sitemap.spec.ts follows each link, so this list can't go stale quietly.
const sections: { title: Phrase; entries: Entry[] }[] = [
  {
    title: 'Shop',
    entries: [
      ['/', 'Home: all ducks, quick view, promo bar'],
      ...products.map((p): Entry => [`/products/${p.id}`, 'Product page: {name}', { name: p.name }]),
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
  const { tr } = ctx
  const lists = sections
    .map(
      (s) => `<section aria-labelledby="sitemap-${s.title.toLowerCase().replace(/\W+/g, '-')}">
      <h2 id="sitemap-${s.title.toLowerCase().replace(/\W+/g, '-')}">${esc(tr(s.title))}</h2>
      <ul class="sitemap-list">${s.entries.map(([path, what, vars]) => `<li><a href="${path}">${esc(path)}</a> <span>${esc(tr(what, vars))}</span></li>`).join('')}</ul>
    </section>`,
    )
    .join('\n    ')
  const accounts = seedUsers
    .map(
      (u) =>
        `<tr><td><code>${esc(u.email)}</code></td><td><code>${esc(u.password)}</code></td><td>${u.role}</td><td>${tr(u.status)}${u.totpSecret ? ', 2FA' : ''}</td></tr>`,
    )
    .join('')
  return layout(
    ctx,
    tr('All pages and test accounts'),
    `    <h1>${tr('All pages and test accounts')}</h1>
    <p class="lede">${tr('Everything in Ducker Shop, and the demo data to test it with. The passwords are public on purpose: this is a practice shop.')}</p>
    ${lists}
    <section aria-labelledby="sitemap-accounts">
      <h2 id="sitemap-accounts">${tr('Test accounts')}</h2>
      <div class="table-wrap">
        <table>
          <caption class="visually-hidden">${tr('Demo accounts')}</caption>
          <thead><tr><th scope="col">${tr('Email')}</th><th scope="col">${tr('Password')}</th><th scope="col">${tr('Role')}</th><th scope="col">${tr('Status')}</th></tr></thead>
          <tbody>${accounts}</tbody>
        </table>
      </div>
      <p>${tr('The admin logs in with a 2FA code: add the secret {secret} to an authenticator app.', { secret: `<code>${esc(totpSecret)}</code>` })}
      ${tr('Ops page: {credentials} (HTTP Basic auth).', { credentials: `<code>${esc(internalCredentials.username)}</code> / <code>${esc(internalCredentials.password)}</code>` })}</p>
    </section>
    <section aria-labelledby="sitemap-payments">
      <h2 id="sitemap-payments">${tr('Cards and codes')}</h2>
      <ul class="sitemap-list">
        <li><code>4242 4242 4242 4242</code> <span>${tr('approved')}</span></li>
        ${Object.entries(declinedCards)
          .map(
            ([card, code]) =>
              `<li><code>${card.replace(/(\d{4})(?=\d)/g, '$1 ')}</code> <span>${esc(translateText(ctx.lang, code.replace(/_/g, ' ')))}</span></li>`,
          )
          .join('\n        ')}
        ${Object.keys(discountCodes)
          .map(
            (code) =>
              `<li><code>${esc(code)}</code> <span>${tr('discount code, {percent}% off the subtotal', { percent: discountCodes[code]! * 100 })}</span></li>`,
          )
          .join('\n        ')}
      </ul>
    </section>`,
  )
}
