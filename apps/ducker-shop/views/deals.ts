import { clientBugs, type BugId } from '../bugs.ts'
import { layout, type ViewContext } from './layout.ts'

// Only the flags the page's scripts read: a page must not list every active bug, not even as tokens
const CLIENT_BUGS: BugId[] = [
  'deals-error-blank',
  'deals-no-retry',
  'focus-thief',
  'js-error',
  'search-race',
  'stock-ignores-zero',
  'thirdparty-blocking',
  'sale-local-midnight',
]

export function dealsPage(ctx: ViewContext, thirdPartyOrigin: string) {
  const config = JSON.stringify(clientBugs(CLIENT_BUGS.filter((id) => ctx.bugs.has(id))))
  return layout(
    ctx,
    'Deals',
    `    <h1>Deals of the week</h1>
    <p class="flash-sale" id="flash-sale" hidden>Flash sale ends in <span role="timer" id="sale-timer">--:--:--</span> <small>(every day at midnight UTC)</small></p>
    <div class="toolbar">
      <label for="deal-search">Search deals</label>
      <input id="deal-search" type="search" autocomplete="off">
      <button type="button" id="refresh-deals">Refresh deals</button>
    </div>
    <p role="status" id="deals-status" class="status"></p>
    <div id="deals-error" class="error" role="alert" hidden>
      <p>Something went wrong while loading deals.</p>
      <button type="button" id="retry-deals">Try again</button>
    </div>
    <div id="offline-banner" class="notice" data-testid="offline-banner" role="alert" hidden>You are offline. Check your connection.</div>
    <section id="deals-list" class="product-grid" aria-label="Deals"></section>
    <aside id="duck-of-the-day" aria-label="Duck of the day"></aside>
    <aside id="promo" class="notice" aria-label="Promotion" tabindex="-1" hidden>Free standard shipping from $50.</aside>
    <p id="js-fallback">The deals page needs JavaScript. See <a href="/">all products</a>.</p>`,
    `<script id="page-config" type="application/json">${config}</script>
  <script src="/bug-flags.js" defer></script>
  <script src="/deals.js" defer></script>
  <script src="/countdown.js" defer></script>
  <script src="${thirdPartyOrigin}/thirdparty/chat.js" async></script>`,
  )
}
