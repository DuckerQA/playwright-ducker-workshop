// Client-rendered deals page: loading, retry, error, offline, search, live stock, GraphQL widget.
const config = JSON.parse(document.getElementById('page-config').textContent)
const has = (bug) => hasBug(config, bug)

const list = document.getElementById('deals-list')
const statusEl = document.getElementById('deals-status')
const errorBox = document.getElementById('deals-error')
const offlineBox = document.getElementById('offline-banner')
const search = document.getElementById('deal-search')
const money = (value) => `$${value.toFixed(2)}`
const stock = {}
let latest = 0
let inFlight = 0

function stockText(n) {
  if (n === undefined) return ''
  if (n === 0 && !has('stock-ignores-zero')) return tr('Sold out')
  if (n <= 5) return tr('Only {n} left', { n })
  return tr('In stock')
}

function renderStock() {
  for (const el of list.querySelectorAll('[data-stock-for]')) el.textContent = stockText(stock[el.dataset.stockFor])
}

function render(deals) {
  // Seeded bug: a hard-coded page size, the 5th deal and later are never shown
  const shown = has('deals-page-size') ? deals.slice(0, 4) : deals
  list.replaceChildren(
    ...shown.map((deal) => {
      const card = document.createElement('article')
      card.className = 'product-card'
      card.setAttribute('aria-labelledby', `deal-${deal.id}`)
      // The heading names the deal, so the photo is decorative (alt=""). Seeded bug: the alt attribute is dropped,
      // and screen readers fall back to reading the file name
      const alt = has('deal-photo-unnamed') ? '' : ' alt=""'
      card.innerHTML = `<div class="product-media"><img src="/img/${deal.id}"${alt} width="160" height="160"></div>
        <h2 id="deal-${deal.id}"><a href="/products/${deal.id}"></a></h2>
        <p class="price"><span class="visually-hidden">${tr('Now')} </span>${money(deal.price)} <s><span class="visually-hidden">${tr('was')} </span>${money(deal.was)}</s></p>
        <p data-testid="stock" data-stock-for="${deal.id}"></p>`
      card.querySelector('h2 a').textContent = deal.name
      return card
    }),
  )
  renderStock()
}

async function fetchDeals(q, attempt = 1) {
  const response = await fetch(`/api/deals?q=${encodeURIComponent(q)}`)
  // Seeded bugs: fetch() doesn't throw on an error status, so a JSON error body is rendered as if it were deals
  if (has('deals-ignore-status')) return response.json()
  if (response.status === 404 && has('deals-404-empty')) return []
  // One automatic retry for server errors: transient 5xx shouldn't reach the user
  if (response.status >= 500 && attempt === 1 && !has('deals-no-retry')) {
    // Seeded bug: the error shows while the retry is in flight and disappears once it succeeds
    if (!has('deals-retry-flash')) return fetchDeals(q, 2)
    errorBox.hidden = false
    const deals = await fetchDeals(q, 2)
    errorBox.hidden = true
    return deals
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

async function load() {
  const seq = ++latest
  // Seeded bug: no loading message, the page just looks empty until the response arrives
  statusEl.textContent = has('deals-no-loading-state') ? '' : tr('Loading deals…')
  errorBox.hidden = true
  offlineBox.hidden = true
  // aria-busy tells assistive tech (and tests) that results are still changing
  inFlight++
  list.setAttribute('aria-busy', 'true')
  try {
    const deals = await fetchDeals(search.value)
    // Ignore responses to searches that were already replaced by a newer one
    if (seq !== latest && !has('search-race')) return
    render(deals)
    // Seeded bug: an empty list says "0 deals" instead of the empty state
    statusEl.textContent =
      deals.length || has('deals-empty-count') ? tr('{n} deals', { n: deals.length }) : tr('No deals right now')
  } catch (error) {
    if (seq !== latest) return
    // Seeded bug: only HTTP errors stop the loading message; a network failure (TypeError) leaves it spinning
    if (error instanceof TypeError && has('deals-spinner-stuck')) return
    statusEl.textContent = ''
    list.replaceChildren()
    // Seeded bug: offline is reported as a generic error, the offline banner never shows
    if (!navigator.onLine && !has('offline-shown-as-error')) offlineBox.hidden = false
    else if (!has('deals-error-blank')) errorBox.hidden = false
  } finally {
    inFlight--
    list.setAttribute('aria-busy', String(inFlight > 0))
  }
}

async function loadDuckOfTheDay() {
  const aside = document.getElementById('duck-of-the-day')
  try {
    // A query goes over GET, like Apollo's useGETForQueries: the operation name is in the URL, there is no body
    const params = new URLSearchParams({
      operationName: 'DuckOfTheDay',
      query: 'query DuckOfTheDay { duckOfTheDay { id name price } }',
    })
    const response = await fetch(`/graphql?${params}`)
    const { data, errors } = await response.json()
    // GraphQL reports a failure with 200 OK and an `errors` array; `data` can still be there, with null fields
    if (errors) {
      // Seeded bug: the upstream error message is shown to the shopper
      aside.textContent = has('graphql-error-leak')
        ? tr('Duck of the day failed: {message}', { message: errors[0].message })
        : tr('Duck of the day is unavailable.')
      return
    }
    // Seeded bug: the price skips the money formatting
    const price = has('duck-of-day-price-raw') ? `$${data.duckOfTheDay.price}` : money(data.duckOfTheDay.price)
    aside.textContent = tr('Duck of the day: {name} ({price})', { name: data.duckOfTheDay.name, price })
  } catch {
    aside.textContent = tr('Duck of the day is unavailable.')
  }
}

function connectStock() {
  const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/stock`)
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (message.type === 'snapshot') Object.assign(stock, message.stock)
    if (message.type === 'update') stock[message.productId] = message.stock
    renderStock()
    // Seeded bug: a crash after rendering. The page looks fine; only the console knows.
    if (has('js-error')) message.stock.debug.toFixed(0).unknown.trim()
  })
}

// The promo appears a moment later. It must not take focus: the user may be typing.
function showPromo() {
  setTimeout(() => {
    const promo = document.getElementById('promo')
    promo.hidden = false
    if (has('focus-thief')) promo.focus()
  }, 800)
}

function start() {
  // Plain HTML fallback, removed once JS runs (more robust than <noscript>)
  document.getElementById('js-fallback')?.remove()
  showPromo()
  search.addEventListener('input', load)
  document.getElementById('refresh-deals').addEventListener('click', load)
  // Seeded bug: the "Try again" button is not wired up
  if (!has('retry-button-dead')) document.getElementById('retry-deals').addEventListener('click', load)
  void load()
  // Seeded bug: a second initial load, e.g. from a framework re-mount
  if (has('deals-double-load')) void load()
  void loadDuckOfTheDay()
  connectStock()
}

if (has('thirdparty-blocking')) {
  // Seeded bug: waits for the third-party chat and calls it unguarded
  window.addEventListener('load', () => {
    window.DuckChat.init()
    start()
  })
} else {
  start()
}
