import { clientBugs, type BugId } from '../bugs.ts'
import { layout, type ViewContext } from './layout.ts'

// Only the flags the page's scripts read: a page must not list every active bug, not even as tokens
const CLIENT_BUGS: BugId[] = [
  'deals-error-blank',
  'deals-no-retry',
  'deals-retry-flash',
  'focus-thief',
  'js-error',
  'search-race',
  'stock-ignores-zero',
  'thirdparty-blocking',
  'sale-local-midnight',
  'deals-ignore-status',
  'deals-404-empty',
  'graphql-error-leak',
  'deals-double-load',
  'deals-no-loading-state',
  'deal-photo-unnamed',
  'duck-of-day-price-raw',
  'deals-empty-count',
  'deals-page-size',
  'deals-spinner-stuck',
  'retry-button-dead',
  'offline-shown-as-error',
]

// A veil over the results while they load (it follows aria-busy, see loading-overlay.js).
// Seeded bug: rendered visible and never hidden, so it covers the deals for good.
const loadingOverlay = (ctx: ViewContext) =>
  `<div id="loading-overlay" class="loading-overlay"${ctx.bugs.has('loading-overlay-stuck') ? '' : ' hidden'}></div>`

export function dealsPage(ctx: ViewContext, thirdPartyOrigin: string) {
  const { tr } = ctx
  const config = JSON.stringify(clientBugs(CLIENT_BUGS.filter((id) => ctx.bugs.has(id))))
  // The "third-party" widget is told the language in its URL (none for English, the URL stays as it was)
  const chatLang = ctx.lang === 'en' ? '' : `?lang=${ctx.lang}`
  return layout(
    ctx,
    tr('Deals'),
    `    <h1>${tr('Deals of the week')}</h1>
    <p class="flash-sale" id="flash-sale" hidden>${tr('Flash sale ends in {timer}', { timer: '<span role="timer" id="sale-timer">--:--:--</span>' })} <small>(${tr('every day at midnight UTC')})</small></p>
    <div class="toolbar">
      <label for="deal-search">${tr('Search deals')}</label>
      <input id="deal-search" type="search" autocomplete="off">
      <button type="button" id="refresh-deals">${tr('Refresh deals')}</button>
    </div>
    <p role="status" id="deals-status" class="status"></p>
    <div id="deals-error" class="error" role="alert" hidden>
      <p>${tr('Something went wrong while loading deals.')}</p>
      <button type="button" id="retry-deals">${tr('Try again')}</button>
    </div>
    <div id="offline-banner" class="notice" data-testid="offline-banner" role="alert" hidden>${tr('You are offline. Check your connection.')}</div>
    <div class="deals-results">
      <section id="deals-list" class="product-grid" aria-label="${tr('Deals')}"></section>
      ${loadingOverlay(ctx)}
    </div>
    <aside id="duck-of-the-day" aria-label="${tr('Duck of the day')}"></aside>
    <aside id="promo" class="notice" aria-label="${tr('Promotion')}" tabindex="-1" hidden>${tr('Free standard shipping from $50.')}</aside>
    <p id="js-fallback">${tr('The deals page needs JavaScript. See {link}.', { link: `<a href="/">${tr('all products')}</a>` })}</p>`,
    `<script id="page-config" type="application/json">${config}</script>
  <script src="/deals.js" defer></script>
  ${ctx.bugs.has('loading-overlay-stuck') ? '' : '<script src="/loading-overlay.js" defer></script>'}
  <script src="/countdown.js" defer></script>
  <script src="${thirdPartyOrigin}/thirdparty/chat.js${chatLang}" async></script>`,
  )
}
