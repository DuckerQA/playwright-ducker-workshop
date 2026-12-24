import { Router, type Response } from 'express'
import { bugs } from '../bugs.ts'
import { deals, newArrivals, products } from '../data.ts'
import { currentUser, field, view } from '../http.ts'
import { isLang, translator } from '../i18n.ts'
import { dealsPage } from '../views/deals.ts'

// Deals API, mounted under /api (after the ?delay/?fail middleware)
export const dealsApi = Router()

// One-letter searches are slow on purpose: their response can arrive after a newer search's
// Premium members get new arrivals on the deals page before everyone else
const earlyAccess = products
  .filter((p) => newArrivals.has(p.id))
  .map((p) => ({ id: p.id, name: p.name, price: Math.round(p.price * 80) / 100, was: p.price }))

dealsApi.get('/deals', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const pool = currentUser(req)?.plan === 'premium' ? [...deals, ...earlyAccess] : deals
  const result = pool.filter((d) => d.name.toLowerCase().includes(q))
  // Seeded bug: a backend refactor renamed `was` to `previousPrice`; the page and every mock still expect `was`
  const body = bugs.has('deals-api-renamed') ? result.map(({ was, ...d }) => ({ ...d, previousPrice: was })) : result
  setTimeout(() => res.json(body), q.length === 1 ? 800 : 0)
})

// Deals page, its third-party widget and the GraphQL widget's endpoint (/graphql, outside /api)
export const dealsPages = Router()

dealsPages.get('/deals', (req, res) => {
  // A different origin for the "third-party" widget: localhost <-> 127.0.0.1 on the same port
  const host = req.hostname === '127.0.0.1' ? 'localhost' : '127.0.0.1'
  res.send(dealsPage(view(req), `${req.protocol}://${host}:${req.socket.localPort}`))
})

// The third-party chat widget: slow, and outside our control. Another origin, so no lang cookie:
// only the ?lang= the page puts in the URL counts, and without it the widget speaks English.
dealsPages.get('/thirdparty/chat.js', (req, res) => {
  const tr = translator(isLang(req.query.lang) ? req.query.lang : 'en')
  setTimeout(() => {
    res.type('application/javascript').send(`window.DuckChat = {
  init() {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'chat-button'
    button.textContent = '${tr('Chat with us')}'
    document.body.append(button)
  },
}
window.DuckChat.init()`)
  }, 1500)
})

// --- A tiny GraphQL-style endpoint: dispatches on operationName (enough to practise mocking) ---

// The page sends queries as GET (like Apollo's useGETForQueries, so caches can keep them); POST works too
function graphql(operation: unknown, res: Response) {
  if (operation === 'DuckOfTheDay') {
    const day = Math.floor(Date.now() / 86_400_000)
    const { id, name, price } = products[day % products.length]!
    res.json({ data: { duckOfTheDay: { id, name, price } } })
    return
  }
  res.status(400).json({ errors: [{ message: `Unknown operation: ${String(operation)}` }] })
}
dealsPages.get('/graphql', (req, res) => graphql(req.query.operationName, res))
dealsPages.post('/graphql', (req, res) => graphql(field(req, 'operationName'), res))
