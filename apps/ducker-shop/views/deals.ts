import { clientBugs } from '../bugs.ts'
import { layout, type ViewContext } from './layout.ts'

export function dealsPage(ctx: ViewContext, thirdPartyOrigin: string) {
  const config = JSON.stringify(clientBugs(ctx.bugs))
  return layout(
    ctx,
    'Deals',
    `    <h1>Deals of the week</h1>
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
  <script src="${thirdPartyOrigin}/thirdparty/chat.js" async></script>`,
  )
}
