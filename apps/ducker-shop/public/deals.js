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
  if (n === 0 && !has('stock-ignores-zero')) return 'Sold out'
  if (n <= 5) return `Only ${n} left`
  return 'In stock'
}

function renderStock() {
  for (const el of list.querySelectorAll('[data-stock-for]')) el.textContent = stockText(stock[el.dataset.stockFor])
}

function render(deals) {
  list.replaceChildren(
    ...deals.map((deal) => {
      const card = document.createElement('article')
      card.className = 'product-card'
      card.setAttribute('aria-labelledby', `deal-${deal.id}`)
      card.innerHTML = `<div class="product-media"><img src="/img/${deal.id}" alt="" width="160" height="160"></div>
        <h2 id="deal-${deal.id}"><a href="/products/${deal.id}"></a></h2>
        <p class="price"><span class="visually-hidden">Now </span>${money(deal.price)} <s><span class="visually-hidden">was </span>${money(deal.was)}</s></p>
        <p data-testid="stock" data-stock-for="${deal.id}"></p>`
      card.querySelector('h2 a').textContent = deal.name
      return card
    }),
  )
  renderStock()
}

async function fetchDeals(q, attempt = 1) {
  const response = await fetch(`/api/deals?q=${encodeURIComponent(q)}`)
  // One automatic retry for server errors: transient 5xx shouldn't reach the user
  if (response.status >= 500 && attempt === 1 && !has('deals-no-retry')) return fetchDeals(q, 2)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

async function load() {
  const seq = ++latest
  statusEl.textContent = 'Loading deals…'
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
    statusEl.textContent = deals.length ? `${deals.length} deals` : 'No deals right now'
  } catch {
    if (seq !== latest) return
    statusEl.textContent = ''
    list.replaceChildren()
    if (!navigator.onLine) offlineBox.hidden = false
    else if (!has('deals-error-blank')) errorBox.hidden = false
  } finally {
    inFlight--
    list.setAttribute('aria-busy', String(inFlight > 0))
  }
}

async function loadDuckOfTheDay() {
  const aside = document.getElementById('duck-of-the-day')
  try {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        operationName: 'DuckOfTheDay',
        query: 'query DuckOfTheDay { duckOfTheDay { id name price } }',
      }),
    })
    const { data } = await response.json()
    aside.textContent = `Duck of the day: ${data.duckOfTheDay.name} (${money(data.duckOfTheDay.price)})`
  } catch {
    aside.textContent = 'Duck of the day is unavailable.'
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
  document.getElementById('retry-deals').addEventListener('click', load)
  void load()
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
