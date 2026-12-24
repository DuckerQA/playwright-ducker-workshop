import { Router } from 'express'
import { bugs, hideBugs } from '../bugs.ts'
import { products } from '../data.ts'
import { body, cookies, field, requireApi, sessionOf, setSessionCookie, userOf } from '../http.ts'
import {
  createSession,
  createUser,
  deleteUser,
  emailExists,
  exportJobs,
  filterUsers,
  heldExportUsers,
  findUser,
  orders,
  placeOrder,
  publicOrder,
  publicUser,
  sessions,
  users,
  validateUser,
} from '../store.ts'
import { verifyTotp } from '../totp.ts'
import { addToCart, cartItems, clearCart } from './cart.ts'
import { careersApi } from './careers.ts'
import { dealsApi } from './deals.ts'
import { exportsApi } from './exports.ts'
import { pickupApi } from './pickup.ts'
import { productsApi } from './products.ts'

export const api = Router()

// Any API call accepts ?delay=<ms> and ?fail=<status> to simulate slow or broken backends
api.use((req, res, next) => {
  const delay = Number(req.query.delay ?? 0)
  const fail = Number(req.query.fail ?? 0)
  if (!Number.isFinite(delay) || delay < 0 || delay > 10_000) {
    res.status(400).json({ error: 'delay must be from 0 to 10000 ms' })
    return
  }
  if (req.query.fail !== undefined && !(Number.isInteger(fail) && fail >= 400 && fail <= 599)) {
    res.status(400).json({ error: 'fail must be an HTTP error status from 400 to 599' })
    return
  }
  setTimeout(() => (fail ? res.status(fail).json({ error: `Simulated ${fail}` }) : next()), delay)
})

api.get('/health', (_req, res) => {
  res.json({ status: 'ok', ...(!hideBugs && { bugs: [...bugs] }) })
})

// Today's offer for the home page promo bar (a real shop would personalise it)
api.get('/promo', (_req, res) => {
  setTimeout(() => res.json({ text: 'Today only: a free rubber-duck sticker with every order' }), 400)
})

api.get('/products', (_req, res) => {
  res.json(bugs.has('api-shape') ? products.map((p) => ({ ...p, price: p.price.toFixed(2) })) : products)
})

// --- Auth ---

api.post('/auth/login', (req, res) => {
  const user = users.find((u) => u.email === field(req, 'email') && u.password === field(req, 'password'))
  if (!user || user.status !== 'active') {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }
  if (user.totpSecret && !bugs.has('totp-not-enforced') && !verifyTotp(user.totpSecret, field(req, 'totp'))) {
    res.status(401).json({ error: 'Two-factor code required', code: 'totp_required' })
    return
  }
  if (!bugs.has('login-200-no-session')) setSessionCookie(res, createSession(user).token)
  res.json(publicUser(user))
})

api.post('/auth/logout', (req, res) => {
  if (!bugs.has('session-survives-logout')) sessions.delete(cookies(req).session ?? '')
  res.clearCookie('session', { path: '/' })
  // Shared computers: the next person must not see this shopper's wishlist or cached files
  if (!bugs.has('wishlist-survives-logout')) res.set('Clear-Site-Data', '"cache", "storage"')
  res.sendStatus(204)
})

api.get('/auth/me', requireApi(), (_req, res) => {
  res.json(publicUser(userOf(res)))
})

// Token login for clients that keep the session in localStorage (the /app page): no cookie, the token is in the body
api.post('/auth/token', (req, res) => {
  const user = users.find((u) => u.email === field(req, 'email') && u.password === field(req, 'password'))
  if (!user || user.status !== 'active' || user.totpSecret) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }
  const session = createSession(user)
  if (bugs.has('token-dead-on-arrival')) session.expiresAt = Date.now() - 1
  res.json({ accessToken: session.token })
})

// --- Cart ---

api.get('/cart', (req, res) => {
  res.json({ items: cartItems(req) })
})

api.post('/cart', (req, res) => {
  const quantity = Number(field(req, 'quantity') ?? 1)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    res.status(400).json({ error: 'Quantity must be a whole number from 1 to 99' })
    return
  }
  if (!addToCart(req, res, field(req, 'productId'), quantity)) {
    res.status(400).json({ error: 'Unknown product' })
    return
  }
  res.status(201).json({ items: cartItems(req, res) })
})

// --- Users (admin; editors can read) ---

api.get('/users', requireApi(...(bugs.has('role-escalation') ? [] : (['admin', 'editor'] as const))), (req, res) => {
  res.json(filterUsers(typeof req.query.q === 'string' ? req.query.q : '').map(publicUser))
})

api.get('/users/:id', requireApi('admin', 'editor'), (req, res) => {
  const user = findUser(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json(publicUser(user))
})

api.post('/users', requireApi('admin'), (req, res) => {
  const input = body(req)
  const details = validateUser(input, false)
  if (details.length) {
    res.status(400).json({ error: 'Validation failed', details })
    return
  }
  if (emailExists(String(input.email))) {
    res.status(409).json({ error: 'Email already registered' })
    return
  }
  const user = createUser(input)
  res.status(201).location(`/api/users/${user.id}`).json(publicUser(user))
})

api.patch('/users/:id', requireApi('admin'), (req, res) => {
  const user = findUser(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  const input = body(req)
  const allowed = { role: input.role, status: input.status }
  const details = validateUser(allowed, true)
  if (details.length) {
    res.status(400).json({ error: 'Validation failed', details })
    return
  }
  Object.assign(user, Object.fromEntries(Object.entries(allowed).filter(([, v]) => v !== undefined)))
  res.json(publicUser(user))
})

// Only admins delete users; the editor-can-delete bug lets editors through too
const canDeleteUsers = requireApi('admin', ...(bugs.has('editor-can-delete') ? (['editor'] as const) : []))
api.delete('/users/:id', canDeleteUsers, (req, res) => {
  const user = findUser(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  if (user.id === userOf(res).id) {
    res.status(409).json({ error: 'You cannot delete your own account' })
    return
  }
  deleteUser(user.id)
  res.sendStatus(204)
})

// --- Orders ---

api.post('/orders', requireApi(), (req, res) => {
  if (bugs.has('order-silent-fail')) {
    res.json({ processed: false })
    return
  }
  const result = placeOrder(userOf(res), body(req))
  if (!result.ok) {
    const { status, ok: _ok, ...error } = result
    res.status(status).json(error)
    return
  }
  clearCart(req)
  res.status(201).location(`/api/orders/${result.order.id}`).json(publicOrder(result.order))
})

api.get('/orders', requireApi(), (_req, res) => {
  res.json(orders.filter((o) => o.userId === userOf(res).id).map(publicOrder))
})

api.get('/orders/:id', requireApi(), (req, res) => {
  const user = userOf(res)
  const order = orders.find((o) => o.id === req.params.id)
  const allowed = order && (order.userId === user.id || user.role === 'admin' || bugs.has('order-idor'))
  if (!allowed) {
    // 404, not 403: don't confirm that someone else's order exists
    res.status(404).json({ error: 'Order not found' })
    return
  }
  res.json(publicOrder(order))
})

// --- Analytics (sendBeacon target) ---

api.post('/analytics', (_req, res) => {
  res.sendStatus(204)
})

// --- Test hooks: on in this demo app (also for a shop started by hand with npm run shop,
// which Playwright reuses locally). A real app would never ship them: TEST_HOOKS=0 turns them off.

if (process.env.TEST_HOOKS !== '0') {
  api.post('/test/expire-session', (req, res) => {
    const s = sessionOf(req)
    const session = s.state === 'valid' ? sessions.get(s.token) : undefined
    if (!session) {
      res.status(401).json({ error: 'Not logged in' })
      return
    }
    session.expiresAt = Date.now() - 1
    res.sendStatus(204)
  })

  // Hold the logged-in user's next export jobs in "processing" until the test releases them: no real timer to race
  api.post('/test/exports/hold', requireApi(), (_req, res) => {
    heldExportUsers.add(userOf(res).id)
    res.sendStatus(204)
  })

  api.post('/test/exports/:id/release', requireApi(), (req, res) => {
    const job = exportJobs.get(String(req.params.id))
    if (!job || job.userId !== userOf(res).id) {
      res.status(404).json({ error: 'Export not found' })
      return
    }
    heldExportUsers.delete(job.userId)
    job.readyAt = Date.now()
    res.sendStatus(204)
  })
}

api.use(dealsApi)
api.use(careersApi)
api.use(exportsApi)
api.use(productsApi)
api.use(pickupApi)

api.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})
