import { Router } from 'express'
import { deals, products } from '../data.ts'
import { field, view } from '../http.ts'
import { dealsPage } from '../views/deals.ts'

// Deals API, mounted under /api (after the ?delay/?fail middleware)
export const dealsApi = Router()

// One-letter searches are slow on purpose: their response can arrive after a newer search's
dealsApi.get('/deals', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const result = deals.filter((d) => d.name.toLowerCase().includes(q))
  setTimeout(() => res.json(result), q.length === 1 ? 800 : 0)
})

// Deals page, its third-party widget and the GraphQL widget's endpoint (/graphql, outside /api)
export const dealsPages = Router()

dealsPages.get('/deals', (req, res) => {
  // A different origin for the "third-party" widget: localhost <-> 127.0.0.1 on the same port
  const host = req.hostname === '127.0.0.1' ? 'localhost' : '127.0.0.1'
  res.send(dealsPage(view(req), `${req.protocol}://${host}:${req.socket.localPort}`))
})

// The third-party chat widget: slow, and outside our control
dealsPages.get('/thirdparty/chat.js', (_req, res) => {
  setTimeout(() => {
    res.type('application/javascript').send(`window.DuckChat = {
  init() {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'chat-button'
    button.textContent = 'Chat with us'
    document.body.append(button)
  },
}
window.DuckChat.init()`)
  }, 1500)
})

// --- A tiny GraphQL-style endpoint: dispatches on operationName (enough to practise mocking) ---

dealsPages.post('/graphql', (req, res) => {
  const operation = field(req, 'operationName')
  if (operation === 'DuckOfTheDay') {
    const day = Math.floor(Date.now() / 86_400_000)
    const { id, name, price } = products[day % products.length]!
    res.json({ data: { duckOfTheDay: { id, name, price } } })
    return
  }
  res.status(400).json({ errors: [{ message: `Unknown operation: ${String(operation)}` }] })
})
