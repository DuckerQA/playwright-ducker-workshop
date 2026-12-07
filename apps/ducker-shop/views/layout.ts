import { clientBugs, hideBugs, type BugId } from '../bugs.ts'
import type { User } from '../data.ts'
import type { Lang, Strings } from '../i18n.ts'

export interface ViewContext {
  bugs: Set<BugId>
  user: User | undefined
  cartCount: number
  lang: Lang
  t: Strings
}

export const esc = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const money = (value: number) => `$${value.toFixed(2)}`

// Seeded CSS bugs
function bugStyles({ bugs }: ViewContext) {
  const css = [
    bugs.has('contrast') && '.price { color: #c8c8c8; }',
    bugs.has('hover-contrast') && 'button:hover { background: #d6d2c4; border-color: #d6d2c4; }',
    bugs.has('focus-outline-none') && '.product-card button:focus-visible { outline: none; }',
    bugs.has('css-order') && '.product-grid .product-card:first-child { order: 99; }',
    bugs.has('card-shadow-lost') && '.product-card { box-shadow: none; }',
    bugs.has('card-link-covers-buttons') && '.product-card h2 a::after { z-index: 4; }',
  ].filter(Boolean)
  return css.length ? `<style>${css.join(' ')}</style>` : ''
}

// The brand mark: a rubber duck in profile. Decorative, the link text names it.
const logoMark = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <ellipse cx="17" cy="21" rx="12" ry="8" fill="#ffc83d"/><circle cx="12" cy="12" r="7" fill="#ffc83d"/>
  <path d="M5 13.5 0.5 15l4.6 1.6z" fill="#f08a24"/><circle cx="10.5" cy="10.5" r="1.4" fill="#13203a"/>
  <path d="M15 20c3 3.4 7.5 3.6 10.5.6" fill="none" stroke="#e0a800" stroke-width="1.6" stroke-linecap="round"/>
</svg>`

// Shown only when the shop runs with BUGS=..., so manual explorers know what is broken on purpose
// Decorative marquee: everything in it is said elsewhere on the page, so it stays out of the a11y tree.
// Rendered twice so the CSS animation can loop at -50% without a jump.
const tickerItems = [
  'Every duck tested in Chromium, Firefox and WebKit',
  'Quack responsibly',
  'Ships with zero known bugs (unless you ask for some)',
  'Rubber-duck debugging included',
  'Flaky tests not accepted for returns',
]
const ticker = `<div class="ticker" aria-hidden="true"><div class="ticker-track">${[...tickerItems, ...tickerItems]
  .map((item) => `<span>${item}</span>`)
  .join('')}</div></div>`

const bugBanner = ({ bugs }: ViewContext) =>
  bugs.size && !hideBugs
    ? `<div class="bug-banner" role="note"><strong>Seeded bugs on:</strong> ${[...bugs].map((b) => `<code>${b}</code>`).join(' ')}</div>`
    : ''

export function layout(ctx: ViewContext, title: string, body: string, scripts = '', head = '') {
  const { t, user } = ctx
  const adminLink = user && user.role !== 'user' ? '<a href="/admin/users">Users</a>' : ''
  const account = user
    ? `${adminLink}
      <a href="/account">${t.account}</a>
      <form method="post" action="/logout"><button type="submit" class="link">${t.logOut}</button></form>`
    : `<a href="/login">${t.logIn}</a>`
  return `<!doctype html>
<html lang="${ctx.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} - Ducker Shop</title>
  <link rel="preload" href="/fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  ${head}${bugStyles(ctx)}
</head>
<body>
  <a class="skip-link" href="#main">${t.skipLink}</a>
  ${bugBanner(ctx)}
  ${ticker}
  <header class="site-header">
    <div class="header-inner">
    <a class="logo" href="/">${logoMark}<span class="logo-name">Ducker Shop</span></a>
    <nav aria-label="Main">
      <a href="/cart" class="cart-shortcut">${t.cart} <span class="badge">${ctx.cartCount}</span></a>
      <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-menu" hidden><span class="visually-hidden">Menu</span></button>
      <div class="nav-menu" id="nav-menu">
      <a href="/">${t.products}</a>
      <a href="/deals">Deals</a>
      <a href="/cart" class="cart-link"${ctx.bugs.has('ghost-label') ? ' aria-label="Shopping bag"' : ''}>${t.cart} <span class="badge" data-testid="cart-count">${ctx.cartCount}</span></a>
      ${account}
      </div>
    </nav>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <p><strong>Ducker Shop</strong> is a demo shop for testing practice, built for the <a href="https://ducker-website.vercel.app/blog">DuckerQA blog</a> and as a training ground for AI testing agents. No real ducks are sold. <a href="/pickup">Find a pickup point</a> · <a href="/sitemap">All pages and test accounts</a>.</p>
      <p>Sandbox cards: <code>4242 4242 4242 4242</code> approved, <code>4000 0000 0000 0002</code> declined.</p>
    </div>
  </footer>
  <script id="sw-config" type="application/json">${JSON.stringify(clientBugs(ctx.bugs.has('sw-caches-pages') ? ['sw-caches-pages'] : []))}</script>
  <script src="/bug-flags.js" defer></script>
  <script src="/sw-register.js" defer></script>
  <script src="/announce.js" defer></script>
  <script src="/nav.js" defer></script>
  ${scripts}
</body>
</html>`
}

export const messagePage = (ctx: ViewContext, title: string, message: string) =>
  layout(
    ctx,
    title,
    `    <h1>${esc(title)}</h1>\n    <p>${esc(message)}</p>\n    <p><a href="/">Back to the shop</a></p>`,
  )

// API field paths -> what the user sees on the form, and the input to jump to
const FIELD_LABELS: Record<string, [label: string, inputId: string]> = {
  email: ['Email', 'email'],
  name: ['Full name', 'name'],
  password: ['Password', 'password'],
  items: ['Cart', ''],
  shippingMethod: ['Shipping method', ''],
  deliveryDate: ['Delivery date', 'deliveryDate'],
  discountCode: ['Discount code', 'discountCode'],
  cardNumber: ['Card number', 'cardNumber'],
  'shippingAddress.name': ['Full name', 'name'],
  'shippingAddress.address': ['Address', 'address'],
  rating: ['Rating', 'rating-5'],
  text: ['Your review', 'review-text'],
}

// Error summary at the top of a form; each entry links to its field (GOV.UK pattern)
export const fieldErrors = (errors: { field: string; message: string }[]) =>
  errors.length
    ? `<div id="form-errors" class="error" role="alert"><p>Please fix the following:</p><ul>${errors
        .map((e) => {
          const [label, inputId] = FIELD_LABELS[e.field] ?? [e.field, '']
          const text = `${esc(label)}: ${esc(e.message)}`
          return `<li>${inputId ? `<a href="#${inputId}">${text}</a>` : text}</li>`
        })
        .join('')}</ul></div>`
    : ''
