// In-memory state. It resets on every restart, so each test run starts clean.
import { randomUUID } from 'node:crypto'
import { bugs } from './bugs.ts'
import { perVisitor } from './state.ts'
import {
  declinedCards,
  discountCodes,
  FREE_SHIPPING_FROM,
  products,
  seedUsers,
  shippingMethods,
  type Plan,
  type Role,
  type ShippingMethod,
  type User,
  type UserStatus,
  seedReviews,
  type Review,
} from './data.ts'

export const users: User[] = perVisitor('users', () => seedUsers.map((u) => ({ ...u })))

export const findProduct = (id: unknown) => products.find((p) => p.id === id)
export const reviews: Review[] = perVisitor('reviews', () => seedReviews.map((r) => ({ ...r })))
export const findUser = (id: unknown) => users.find((u) => u.id === id)

export const publicUser = ({ id, email, name, role, status, plan, createdAt }: User) => ({
  id,
  email,
  name,
  role,
  status,
  plan,
  createdAt,
})

// --- Sessions ---

export interface Session {
  token: string
  userId: string
  expiresAt: number
}

const SESSION_TTL_MS = Number(process.env.SESSION_TTL_SECONDS ?? 3600) * 1000
export const sessions = perVisitor('sessions', () => new Map<string, Session>())

export function createSession(user: User) {
  const session = { token: randomUUID(), userId: user.id, expiresAt: Date.now() + SESSION_TTL_MS }
  sessions.set(session.token, session)
  return session
}

export function endSessionsOf(userId: string) {
  for (const [token, s] of sessions) if (s.userId === userId) sessions.delete(token)
}

// Logins waiting for the second factor
export const pendingLogins = perVisitor('pendingLogins', () => new Map<string, { userId: string; expiresAt: number }>())

// --- Carts (keyed by a cart cookie, so every browser context starts empty) ---

export const carts = perVisitor('carts', () => new Map<string, Map<string, number>>())

// --- Users ---

export interface UserInput {
  email?: unknown
  name?: unknown
  role?: unknown
  password?: unknown
  status?: unknown
  plan?: unknown
}

export interface FieldError {
  field: string
  message: string
}

const ROLES: Role[] = ['user', 'editor', 'admin']
const STATUSES: UserStatus[] = ['active', 'inactive']
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validateUser(input: UserInput, partial: boolean) {
  const errors: FieldError[] = []
  const check = (field: keyof UserInput, valid: boolean, message: string) => {
    if ((!partial || input[field] !== undefined) && !valid) errors.push({ field, message })
  }
  if (!bugs.has('validation-missing')) {
    check('email', typeof input.email === 'string' && EMAIL.test(input.email), 'Must be a valid email address')
  }
  check('name', typeof input.name === 'string' && input.name.trim().length > 0, 'Is required')
  check('password', typeof input.password === 'string' && input.password.length >= 8, 'Must have at least 8 characters')
  check('role', ROLES.includes(input.role as Role), `Must be one of: ${ROLES.join(', ')}`)
  if (input.status !== undefined)
    check('status', STATUSES.includes(input.status as UserStatus), 'Must be active or inactive')
  if (input.plan !== undefined)
    check('plan', input.plan === 'free' || input.plan === 'premium', 'Must be free or premium')
  return errors
}

export function createUser(input: UserInput) {
  const user: User = {
    id: `u-${randomUUID().slice(0, 8)}`,
    email: String(input.email).toLowerCase(),
    name: String(input.name).trim(),
    role: input.role as Role,
    status: (input.status as UserStatus | undefined) ?? 'active',
    plan: (input.plan as Plan | undefined) ?? 'free',
    password: String(input.password),
    createdAt: new Date().toISOString().slice(0, 10),
  }
  users.push(user)
  return user
}

export function deleteUser(id: string) {
  const index = bugs.has('delete-wrong-user') ? 0 : users.findIndex((u) => u.id === id)
  const [removed] = users.splice(index, 1)
  if (removed) endSessionsOf(removed.id)
}

export function filterUsers(query: string) {
  const q = query.trim()
  if (!q) return users
  if (bugs.has('filter-case-sensitive')) return users.filter((u) => u.name.includes(q) || u.email.includes(q))
  const lower = q.toLowerCase()
  return users.filter((u) => u.name.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower))
}

// --- Orders ---

export interface OrderItem {
  productId: string
  name: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  userId: string
  status: 'pending' | 'confirmed'
  items: OrderItem[]
  currency: 'USD'
  shippingMethod: ShippingMethod
  deliveryDate: string
  shippingAddress: { name: string; address: string }
  discountCode: string | null
  subtotal: number
  discount: number
  shipping: number
  total: number
  createdAt: string
}

export const orders: Order[] = perVisitor('orders', (): Order[] => [])

const cents = (value: number) => Math.round(value * 100) / 100
const isoDay = (date: Date) => date.toISOString().slice(0, 10)
const addDays = (days: number) => isoDay(new Date(Date.now() + days * 86_400_000))

export type PlaceOrderResult =
  { ok: true; order: Order } | { ok: false; status: number; error: string; code?: string; details?: FieldError[] }

// Prices always come from the catalogue: the client only says what and how many
export function placeOrder(user: User, input: Record<string, unknown>): PlaceOrderResult {
  const details: FieldError[] = []
  const rawItems = Array.isArray(input.items) ? (input.items as Record<string, unknown>[]) : []
  if (!rawItems.length) details.push({ field: 'items', message: 'At least one item is required' })

  const items: OrderItem[] = []
  rawItems.forEach((item, i) => {
    const product = findProduct(item.productId)
    const quantity = Number(item.quantity)
    if (!product) details.push({ field: `items[${i}].productId`, message: 'Unknown product' })
    else if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      details.push({ field: `items[${i}].quantity`, message: 'Must be a whole number from 1 to 99' })
    } else {
      const clientPrice = Number(item.unitPrice)
      const unitPrice = bugs.has('price-from-client') && clientPrice > 0 ? clientPrice : product.price
      items.push({ productId: product.id, name: product.name, quantity, unitPrice })
    }
  })

  const shippingMethod = input.shippingMethod as ShippingMethod
  if (!(shippingMethod in shippingMethods))
    details.push({ field: 'shippingMethod', message: 'Must be standard or express' })

  const deliveryDate = typeof input.deliveryDate === 'string' ? input.deliveryDate : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate) || deliveryDate < addDays(1) || deliveryDate > addDays(30)) {
    details.push({ field: 'deliveryDate', message: 'Must be between tomorrow and 30 days from now' })
  }

  const address = (input.shippingAddress ?? {}) as Record<string, unknown>
  const name = typeof address.name === 'string' ? address.name.trim() : ''
  const street = typeof address.address === 'string' ? address.address.trim() : ''
  if (!name) details.push({ field: 'shippingAddress.name', message: 'Is required' })
  if (!street) details.push({ field: 'shippingAddress.address', message: 'Is required' })

  const discountCode =
    typeof input.discountCode === 'string' && input.discountCode ? input.discountCode.toUpperCase() : null
  if (discountCode && !(discountCode in discountCodes)) details.push({ field: 'discountCode', message: 'Unknown code' })

  const card = (typeof input.cardNumber === 'string' ? input.cardNumber : '').replace(/\s/g, '')
  if (!/^\d{16}$/.test(card)) details.push({ field: 'cardNumber', message: 'Must have 16 digits' })

  if (input.currency !== undefined && input.currency !== 'USD')
    details.push({ field: 'currency', message: 'Only USD is supported' })

  if (details.length) return { ok: false, status: 400, error: 'Validation failed', details }

  const declineCode = declinedCards[card]
  if (declineCode) return { ok: false, status: 402, error: 'Payment declined', code: declineCode }

  const subtotal = cents(items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0))
  const rate = discountCode && !bugs.has('discount-ignored') ? (discountCodes[discountCode] ?? 0) : 0
  const discount = cents(subtotal * rate)
  const shipping = shippingMethod === 'standard' && subtotal >= FREE_SHIPPING_FROM ? 0 : shippingMethods[shippingMethod]
  const order: Order = {
    id: `DO-${randomUUID().slice(0, 8).toUpperCase()}`,
    userId: user.id,
    // Seeded bug: the payment confirmation never updates the order
    status: bugs.has('order-stays-pending') ? 'pending' : 'confirmed',
    items,
    currency: 'USD',
    shippingMethod,
    deliveryDate,
    shippingAddress: { name, address: street },
    discountCode,
    subtotal,
    discount,
    shipping,
    total: cents(subtotal - discount + shipping),
    createdAt: new Date().toISOString(),
  }
  orders.push(order)
  return { ok: true, order }
}

export const publicOrder = ({ userId: _userId, ...order }: Order) => order

// Emails are unique regardless of case
export const emailExists = (email: string) => users.some((u) => u.email.toLowerCase() === email.toLowerCase())

// Registration uses the same rule, unless the seeded bug makes it case-sensitive
export function emailTaken(email: string) {
  return bugs.has('register-duplicate-allowed') ? users.some((u) => u.email === email) : emailExists(email)
}

// --- Export jobs: asynchronous on purpose, so tests have to wait for the real state ---

export type ExportFormat = 'csv' | 'pdf'

export interface ExportJob {
  id: string
  userId: string
  format: ExportFormat
  createdAt: number
  readyAt: number
}

export const exportJobs = perVisitor('exportJobs', () => new Map<string, ExportJob>())
// Test hook state: users whose new export jobs wait until a test releases them (POST /api/test/exports/...)
export const heldExportUsers = perVisitor('heldExportUsers', () => new Set<string>())

export function createExport(user: User, format: ExportFormat) {
  const now = Date.now()
  // 1.5 to 2.5 s: long enough that a test which doesn't wait properly fails.
  // Seeded bug: the worker never picks up the job.
  const held = heldExportUsers.has(user.id) || bugs.has('export-stuck')
  const job = {
    id: `EX-${randomUUID().slice(0, 8).toUpperCase()}`,
    userId: user.id,
    format,
    createdAt: now,
    readyAt: held ? Infinity : now + 1500 + Math.random() * 1000,
  }
  exportJobs.set(job.id, job)
  return job
}

export function exportStatus(job: ExportJob) {
  const now = Date.now()
  const status = now < job.createdAt + 300 ? 'queued' : now < job.readyAt ? 'processing' : 'completed'
  return {
    id: job.id,
    format: job.format,
    status,
    downloadUrl: status === 'completed' ? `/api/exports/${job.id}/file` : null,
  }
}

export function exportFile(job: ExportJob) {
  const rows = orders.filter((o) => o.userId === job.userId)
  const day = new Date(job.createdAt).toISOString().slice(0, 10)
  // Seeded bug: the PDF export hands out the CSV file under a .pdf name
  if (job.format === 'csv' || bugs.has('pdf-export-not-pdf')) {
    const lines = [
      'order,date,total',
      ...(bugs.has('export-empty') ? [] : rows.map((o) => `${o.id},${o.createdAt.slice(0, 10)},${o.total.toFixed(2)}`)),
    ]
    const filename = job.format === 'pdf' ? `orders-${day}.pdf` : `orders-${day}.csv`
    return { filename, type: 'text/csv', body: Buffer.from(`${lines.join('\n')}\n`) }
  }
  return {
    filename: `orders-${day}.pdf`,
    type: 'application/pdf',
    body: minimalPdf(`Ducker Shop orders: ${rows.length}`),
  }
}

// A one-page PDF with a line of text, built by hand (no dependency)
function minimalPdf(text: string) {
  const stream = `BT /F1 18 Tf 72 720 Td (${text.replace(/[()\\]/g, '')}) Tj ET`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

// --- Reviews ---

export const reviewsOf = (productId: string) => reviews.filter((r) => r.productId === productId)

export function ratingOf(productId: string) {
  const list = reviewsOf(productId)
  const average = list.length ? Math.round((list.reduce((sum, r) => sum + r.rating, 0) / list.length) * 10) / 10 : null
  return { average, count: list.length }
}

export function validateReview(input: Record<string, unknown>) {
  const details: FieldError[] = []
  const rating = Number(input.rating)
  // Seeded bug: any number passes (0, 6, 2.5); a missing or non-numeric rating is still refused
  const valid = bugs.has('review-rating-unvalidated')
    ? input.rating !== undefined && input.rating !== null && input.rating !== '' && Number.isFinite(rating)
    : Number.isInteger(rating) && rating >= 1 && rating <= 5
  if (!valid) details.push({ field: 'rating', message: 'Pick 1 to 5 stars' })
  const text = typeof input.text === 'string' ? input.text.trim() : ''
  if (text.length < 3 || text.length > 500) details.push({ field: 'text', message: 'Must be 3 to 500 characters' })
  return { details, rating, text }
}

export function addReview(user: User, productId: string, rating: number, text: string) {
  const review: Review = {
    id: `r-${randomUUID().slice(0, 8)}`,
    productId,
    author: user.name,
    rating,
    text,
    createdAt: isoDay(new Date()),
  }
  reviews.push(review)
  return review
}
