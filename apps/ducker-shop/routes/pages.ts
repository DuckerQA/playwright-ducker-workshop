import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { imageFile, internalCredentials, products, type Role } from '../data.ts'
import { body, cookies, field, requirePage, safeNext, sessionOf, setSessionCookie, userOf, view } from '../http.ts'
import {
  createSession,
  deleteUser,
  filterUsers,
  findProduct,
  findUser,
  orders,
  pendingLogins,
  placeOrder,
  sessions,
  users,
  validateUser,
} from '../store.ts'
import { verifyTotp } from '../totp.ts'
import { accountPage, orderNotFound, orderPage } from '../views/account.ts'
import { internalStatusPage, userDetailPage, usersPage } from '../views/admin.ts'
import { loginPage, totpPage } from '../views/auth.ts'
import { checkoutPage } from '../views/checkout.ts'
import { isLang, translateText } from '../i18n.ts'
import { messagePage } from '../views/layout.ts'
import { sitemapPage } from '../views/sitemap.ts'
import { cartPage, homePage, productImage, wishlistPage } from '../views/shop.ts'
import { addToCart, cartLines, clearCart } from './cart.ts'

export const pages = Router()

const text = (value: unknown) => (typeof value === 'string' ? value : '')

// requirePage stores nothing in res.locals; read the user again for page handlers
pages.use((req, res, next) => {
  const s = sessionOf(req)
  if (s.state === 'valid') res.locals.user = s.user
  next()
})

pages.get('/', (req, res) => {
  res.send(homePage(view(req), products, findProduct(req.query.added)))
})

// Language switcher in the header: remember the choice, then go back to the page it came from
pages.get('/lang/:lang', (req, res) => {
  if (!isLang(req.params.lang)) {
    res.status(404).send(messagePage(view(req), 'Not found', 'This shop does not speak that language.'))
    return
  }
  res.cookie('lang', req.params.lang, { sameSite: 'lax', path: '/', maxAge: 365 * 24 * 60 * 60 * 1000 })
  res.redirect(303, safeNext(req.query.next) ?? '/')
})

pages.get('/img/:id.svg', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) {
    res.sendStatus(404)
    return
  }
  res.type('image/svg+xml').send(productImage(product))
})

// One URL per product image: the photo if there is one, otherwise the SVG
pages.get('/img/:id', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) {
    res.sendStatus(404)
    return
  }
  const file = imageFile(product.id)
  if (file.endsWith('.svg')) res.type('image/svg+xml').send(productImage(product))
  else res.sendFile(path.join(import.meta.dirname, '../public/img', file))
})

// --- Cart and checkout ---

pages.post('/cart/add', (req, res) => {
  const fromProductPage = field(req, 'returnTo') === 'product'
  const quantity = Number(field(req, 'quantity') ?? 1)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    res.status(400).send(messagePage(view(req), 'Invalid quantity', 'Pick a quantity from 1 to 99.'))
    return
  }
  const added = fromProductPage && bugs.has('quantity-ignored') ? 1 : quantity
  const product = addToCart(req, res, field(req, 'productId'), added)
  if (!product) {
    res.sendStatus(400)
    return
  }
  const lang = req.query.lang ? `&lang=${text(req.query.lang)}` : ''
  res.redirect(303, fromProductPage ? `/products/${product.id}?added=${added}${lang}` : `/?added=${product.id}${lang}`)
})

pages.get('/cart', (req, res) => {
  res.send(cartPage(view(req), cartLines(req)))
})

pages.get('/checkout', requirePage(), (req, res) => {
  res.send(checkoutPage(view(req), cartLines(req)))
})

// Fallback without JavaScript: the same order service as the API
pages.post('/checkout', requirePage(), (req, res) => {
  if (bugs.has('checkout-requires-js')) {
    res.status(405).send(messagePage(view(req), 'Please enable JavaScript', 'Checkout needs JavaScript.'))
    return
  }
  const lines = cartLines(req)
  const values = {
    name: text(field(req, 'name')),
    address: text(field(req, 'address')),
    shippingMethod: text(field(req, 'shippingMethod')),
    deliveryDate: text(field(req, 'deliveryDate')),
    discountCode: text(field(req, 'discountCode')),
  }
  const result = placeOrder(userOf(res), {
    ...values,
    items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
    shippingAddress: { name: values.name, address: values.address },
    cardNumber: field(req, 'cardNumber'),
  })
  if (!result.ok) {
    const expired = result.code === 'expired_card' && !bugs.has('expired-card-generic')
    const paymentError =
      result.status !== 402
        ? undefined
        : expired
          ? 'Your card has expired. Please use a different card.'
          : 'Payment declined. Please use a different card.'
    res.status(result.status).send(checkoutPage(view(req), lines, { errors: result.details, values, paymentError }))
    return
  }
  clearCart(req)
  res.redirect(303, `/orders/${result.order.id}`)
})

pages.get('/orders/:id', requirePage(), (req, res) => {
  const order = orders.find((o) => o.id === req.params.id && o.userId === userOf(res).id)
  if (!order) {
    res.status(404).send(orderNotFound(view(req)))
    return
  }
  res.send(orderPage(view(req), order))
})

pages.get('/sitemap', (req, res) => {
  res.send(sitemapPage(view(req)))
})

pages.get('/wishlist', (req, res) => {
  res.send(wishlistPage(view(req)))
})

// Served by the service worker when a page can't be loaded
pages.get('/offline', (req, res) => {
  res.send(
    messagePage(view(req), "You're offline", 'This page needs a connection. Your cart is safe, try again in a moment.'),
  )
})

// --- Login, 2FA, logout ---

pages.get('/login', (req, res) => {
  const notice = req.query.expired ? 'Your session has expired. Please log in again.' : undefined
  res.send(loginPage(view(req), { notice, next: safeNext(req.query.next) }))
})

pages.post('/login', (req, res) => {
  const email = text(field(req, 'email'))
  const next = safeNext(field(req, 'next'))
  const user = users.find((u) => u.email === email && u.password === field(req, 'password') && u.status === 'active')
  if (!user) {
    res.status(401).send(loginPage(view(req), { error: 'Invalid email or password', email, next }))
    return
  }
  if (user.totpSecret) {
    const pendingToken = randomUUID()
    pendingLogins.set(pendingToken, { userId: user.id, expiresAt: Date.now() + 5 * 60_000 })
    res.send(totpPage(view(req), pendingToken, undefined, next))
    return
  }
  setSessionCookie(res, createSession(user).token)
  res.redirect(303, bugs.has('login-ignores-next') ? '/account' : (next ?? '/account'))
})

pages.post('/login/verify', (req, res) => {
  const pendingToken = text(field(req, 'pendingToken'))
  const next = safeNext(field(req, 'next'))
  const pending = pendingLogins.get(pendingToken)
  const user = pending && pending.expiresAt > Date.now() ? findUser(pending.userId) : undefined
  if (!user?.totpSecret) {
    res.redirect(303, '/login')
    return
  }
  if (!verifyTotp(user.totpSecret, field(req, 'code'))) {
    res.status(401).send(totpPage(view(req), pendingToken, 'Invalid verification code', next))
    return
  }
  pendingLogins.delete(pendingToken)
  setSessionCookie(res, createSession(user).token)
  res.redirect(303, next ?? '/account')
})

pages.post('/logout', (req, res) => {
  sessions.delete(cookies(req).session ?? '')
  res.clearCookie('session', { path: '/' })
  // Shared computers: the next person must not see this shopper's wishlist or cached files
  if (!bugs.has('wishlist-survives-logout')) res.set('Clear-Site-Data', '"cache", "storage"')
  res.redirect(303, '/')
})

pages.get('/account', requirePage(), (req, res) => {
  const user = userOf(res)
  res.send(
    accountPage(
      view(req),
      user,
      orders.filter((o) => o.userId === user.id),
    ),
  )
})

// --- Admin ---

// Seeded bugs: editors are locked out of the users list (403 "Access denied"), or any logged-in user gets in
const usersListRoles: Role[] = bugs.has('users-list-open')
  ? []
  : bugs.has('editor-locked-out')
    ? ['admin']
    : ['admin', 'editor']

pages.get('/admin/users', requirePage(...usersListRoles), (req, res) => {
  const q = text(req.query.q)
  const ctx = view(req)
  const status = req.query.deleted
    ? translateText(ctx.lang, 'User deleted')
    : req.query.updated
      ? translateText(ctx.lang, 'Role updated for {email}', { email: text(req.query.updated) })
      : ''
  res.send(usersPage(ctx, filterUsers(q), { q, status }))
})

pages.get('/admin/users/:id', requirePage('admin', 'editor'), (req, res) => {
  const user = findUser(req.params.id)
  if (!user) {
    res.status(404).send(messagePage(view(req), 'User not found', 'No user with that id.'))
    return
  }
  res.send(userDetailPage(view(req), user))
})

pages.post('/admin/users/:id/role', requirePage('admin'), (req, res) => {
  const user = findUser(req.params.id)
  const role = body(req).role
  if (!user || validateUser({ role }, true).length) {
    res.sendStatus(400)
    return
  }
  if (!bugs.has('role-not-saved')) user.role = role as typeof user.role
  res.redirect(303, `/admin/users?updated=${encodeURIComponent(user.email)}`)
})

// Only admins delete users; the editor-can-delete bug lets editors through too
const canDeleteUsers = requirePage('admin', ...(bugs.has('editor-can-delete') ? (['editor'] as const) : []))
pages.post('/admin/users/:id/delete', canDeleteUsers, (req, res) => {
  const user = findUser(req.params.id)
  if (!user || user.id === userOf(res).id) {
    res.sendStatus(400)
    return
  }
  deleteUser(user.id)
  // Seeded bug: the form route also deletes every user whose name starts with the same word (a LIKE 'word%' query)
  if (bugs.has('delete-same-name-prefix')) {
    const word = user.name.split(' ')[0]
    for (const other of filterUsers('').filter((u) => u.name.split(' ')[0] === word)) deleteUser(other.id)
  }
  res.redirect(303, '/admin/users?deleted=1')
})

// --- Internal page behind HTTP Basic auth ---

const startedAt = Date.now()
pages.get('/internal/status', (req, res) => {
  const expected = `Basic ${Buffer.from(`${internalCredentials.username}:${internalCredentials.password}`).toString('base64')}`
  if (req.headers.authorization !== expected) {
    res.set('WWW-Authenticate', 'Basic realm="Ducker internal"').status(401).send('Authentication required')
    return
  }
  res.send(internalStatusPage(view(req), Math.round((Date.now() - startedAt) / 1000)))
})
