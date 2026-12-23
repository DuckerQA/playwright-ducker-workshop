import { clientBugs, hideBugs, type BugId } from '../bugs.ts'
import type { User } from '../data.ts'
import { clientStrings, languageNames, translateText, type Lang, type Strings, type Translate } from '../i18n.ts'

export interface ViewContext {
  bugs: Set<BugId>
  user: User | undefined
  cartCount: number
  lang: Lang
  t: Strings
  tr: Translate
  path: string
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
    bugs.has('focus-outline-transparent') && '.product-card button:focus-visible { outline-color: transparent; }',
    bugs.has('css-order') && '.product-grid .product-card:first-child { order: 99; }',
    bugs.has('card-shadow-lost') && '.product-card { box-shadow: none; }',
    bugs.has('card-link-covers-buttons') && '.product-card h2 a::after { z-index: 4; }',
    bugs.has('touch-hides-cart') &&
      '@media (pointer: coarse) { .site-header nav[data-menu] .cart-shortcut { display: none; } }',
    bugs.has('nav-focus-hidden') && '.site-header nav a:focus-visible { outline: none; }',
    bugs.has('contrast-aa-only') && '.product-card p { color: #6b6b6b; }',
    bugs.has('link-color-only') && '.site-footer a { text-decoration: none; }',
    bugs.has('hero-overflow') && '.hero { width: 1400px; }',
    bugs.has('cart-name-no-ellipsis') && '.cart-name { text-overflow: clip; }',
    bugs.has('logo-squashed') && '.logo-mark { width: calc(2.6rem - 3px); }',
  ].filter(Boolean)
  return css.length ? `<style>${css.join(' ')}</style>` : ''
}

// The brand mark: a rubber duck badge. Decorative, the link text names it.
const logoMark = '<img class="logo-mark" src="/logo.webp" alt="" width="64" height="64">'

// Shown only when the shop runs with BUGS=..., so manual explorers know what is broken on purpose
// Decorative marquee: everything in it is said elsewhere on the page, so it stays out of the a11y tree.
// Rendered twice so the CSS animation can loop at -50% without a jump.
const tickerItems = [
  'Every duck tested in Chromium, Firefox and WebKit',
  'Quack responsibly',
  'Ships with zero known bugs (unless you ask for some)',
  'Rubber-duck debugging included',
  'Flaky tests not accepted for returns',
] as const
const ticker = ({ tr }: ViewContext) =>
  `<div class="ticker" aria-hidden="true"><div class="ticker-track">${[...tickerItems, ...tickerItems]
    .map((item) => `<span>${tr(item)}</span>`)
    .join('')}</div></div>`

// Flags are drawn, not emoji: Windows shows emoji flags as two letters. Decorative, the language name says it.
const flags: Record<Lang, string> = {
  en: '<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="4" d="m0 0 30 20M30 0 0 20"/><path stroke="#c8102e" stroke-width="1.6" d="m0 0 30 20M30 0 0 20"/><path stroke="#fff" stroke-width="6" d="M15 0v20M0 10h30"/><path stroke="#c8102e" stroke-width="3.4" d="M15 0v20M0 10h30"/>',
  de: '<path d="M0 0h30v7H0z"/><path fill="#d00" d="M0 6.6h30v6.8H0z"/><path fill="#ffce00" d="M0 13.3h30V20H0z"/>',
  es: '<path fill="#aa151b" d="M0 0h30v20H0z"/><path fill="#f1bf00" d="M0 5h30v10H0z"/>',
  pl: '<path fill="#fff" d="M0 0h30v10H0z"/><path fill="#dc143c" d="M0 10h30v10H0z"/>',
}
const flag = (code: Lang) =>
  `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true" focusable="false">${flags[code]}</svg>`

// A disclosure (<details>), so it opens without JavaScript; the links go through /lang/:lang, which saves the
// choice and comes back to this page. nav.js only adds closing on Escape and on a click elsewhere.
const langMenu = ({ lang, path, tr }: ViewContext) =>
  `<details class="lang-menu">
        <summary>${flag(lang)}<span>${lang.toUpperCase()}</span><span class="visually-hidden">, ${tr('change language')}</span></summary>
        <ul>${(Object.keys(languageNames) as Lang[])
          .map(
            (code) =>
              `<li><a href="/lang/${code}?next=${encodeURIComponent(path)}" lang="${code}" hreflang="${code}"${code === lang ? ' aria-current="true"' : ''}>${flag(code)}${languageNames[code]}</a></li>`,
          )
          .join('')}</ul>
      </details>`

const bugBanner = (ctx: ViewContext) =>
  ctx.bugs.size && !hideBugs
    ? `<div class="bug-banner" role="note"><strong>${ctx.tr('Seeded bugs on:')}</strong> ${[...ctx.bugs].map((b) => `<code>${b}</code>`).join(' ')}</div>`
    : ''

export function layout(ctx: ViewContext, title: string, body: string, scripts = '', head = '') {
  const { t, tr, user } = ctx
  const adminLink = user && user.role !== 'user' ? `<a href="/admin/users">${tr('Users')}</a>` : ''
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
  <link rel="icon" href="/favicon.ico?v=2">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
  <link rel="stylesheet" href="/styles.css">
  ${head}${bugStyles(ctx)}
</head>
<body>
  <a class="skip-link" href="#main">${t.skipLink}</a>
  ${bugBanner(ctx)}
  ${ticker(ctx)}
  <header class="site-header">
    <div class="header-inner">
    <a class="logo" href="/">${logoMark}<span class="logo-name">Ducker Shop</span></a>
    <nav aria-label="${tr('Main')}">
      <a href="/cart" class="cart-shortcut">${t.cart} <span class="badge">${ctx.cartCount}</span></a>
      <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-menu" hidden><span class="visually-hidden">${tr('Menu')}</span></button>
      <div class="nav-menu" id="nav-menu"${ctx.bugs.has('nav-requires-js') ? ' hidden' : ''}>
      <a href="/">${t.products}</a>
      <a href="/deals">${tr('Deals')}</a>
      <a href="/cart" class="cart-link"${ctx.bugs.has('ghost-label') ? ' aria-label="Shopping bag"' : ''}>${t.cart} <span class="badge" data-testid="cart-count">${ctx.cartCount}</span></a>
      ${account}
      ${langMenu(ctx)}
      </div>
    </nav>
    </div>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <p>${tr('{shop} is a demo shop for testing practice, built for the {blog} and as a training ground for AI testing agents. No real ducks are sold.', { shop: '<strong>Ducker Shop</strong>', blog: `<a href="https://ducker-website.vercel.app/blog">${tr('DuckerQA blog')}</a>` })} <a href="/pickup">${tr('Find a pickup point')}</a> · <a href="/sitemap">${tr('All pages and test accounts')}</a>.</p>
      <p>${tr('Sandbox cards: {approved} approved, {declined} declined.', { approved: '<code>4242 4242 4242 4242</code>', declined: '<code>4000 0000 0000 0002</code>' })}</p>
    </div>
  </footer>
  <script id="sw-config" type="application/json">${JSON.stringify(clientBugs(ctx.bugs.has('sw-caches-pages') ? ['sw-caches-pages'] : []))}</script>
  <script id="i18n-data" type="application/json">${JSON.stringify(clientStrings(ctx.lang)).replace(/</g, '\\u003c')}</script>
  <script src="/i18n.js" defer></script>
  <script src="/bug-flags.js" defer></script>
  <script src="/sw-register.js" defer></script>
  <script src="/announce.js" defer></script>
  <script src="/nav.js" defer></script>
  ${scripts}
</body>
</html>`
}

// Callers pass English; the text is translated here, so every route's message has to be in a phrase book
export function messagePage(ctx: ViewContext, title: string, message: string) {
  const heading = translateText(ctx.lang, title)
  return layout(
    ctx,
    heading,
    `    <h1>${esc(heading)}</h1>\n    <p>${esc(translateText(ctx.lang, message))}</p>\n    <p><a href="/">${ctx.tr('Back to the shop')}</a></p>`,
  )
}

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
// Labels and the validators' messages are English; they are translated here, so each needs a phrase book entry
export const fieldErrors = (ctx: ViewContext, errors: { field: string; message: string }[]) =>
  errors.length
    ? `<div id="form-errors" class="error" role="alert"><p>${ctx.tr('Please fix the following:')}</p><ul>${errors
        .map((e) => {
          const [label, inputId] = FIELD_LABELS[e.field] ?? [e.field, '']
          const text = `${esc(translateText(ctx.lang, label))}: ${esc(translateText(ctx.lang, e.message))}`
          return `<li>${inputId ? `<a href="#${inputId}">${text}</a>` : text}</li>`
        })
        .join('')}</ul></div>`
    : ''
