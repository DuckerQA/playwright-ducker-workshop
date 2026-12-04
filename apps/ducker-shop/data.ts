export type Role = 'user' | 'editor' | 'admin'
export type UserStatus = 'active' | 'inactive'
export type Plan = 'free' | 'premium'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  color: string
}

export interface User {
  id: string
  email: string
  name: string
  role: Role
  status: UserStatus
  plan: Plan
  password: string
  createdAt: string
  // Base32 TOTP secret. Accounts with a secret must pass 2FA
  totpSecret?: string
}

export const products: Product[] = [
  { id: 'classic', name: 'Classic Duck', description: 'The original rubber duck.', price: 9.99, color: '#f5c518' },
  { id: 'debug', name: 'Debug Duck', description: 'Listens while you explain the bug.', price: 14.5, color: '#4caf50' },
  { id: 'pirate', name: 'Pirate Duck', description: 'Sails through flaky pipelines.', price: 12, color: '#37474f' },
  { id: 'astronaut', name: 'Astronaut Duck', description: 'Tested in zero gravity.', price: 19.99, color: '#90a4ae' },
  {
    id: 'flaky',
    name: 'Flaky Duck',
    description: 'Passes on Tuesdays. Fails when you watch.',
    price: 13.49,
    color: '#9b5de5',
  },
  { id: 'hotfix', name: 'Hotfix Duck', description: 'Ships Friday at 4:59 pm.', price: 17.99, color: '#f15bb5' },
]

// New arrivals get a badge and are not on the deals page yet
export const newArrivals = new Set(['flaky', 'hotfix'])

// Products with a photo (public/img/<id>.webp); the rest are drawn as SVG
const photos = new Set(['debug', 'pirate', 'flaky', 'hotfix'])
export const imageFile = (id: string) => (photos.has(id) ? `${id}.webp` : `${id}.svg`)

// Demo accounts. The passwords are public on purpose: tests read them from .env (see .env.example)
const seed = (id: string, email: string, name: string, role: Role, status: UserStatus, createdAt: string): User => ({
  id,
  email,
  name,
  role,
  status,
  plan: role === 'admin' ? 'premium' : 'free',
  createdAt,
  password: `quack-${email.split('@')[0]}-123`,
})

export const seedUsers: User[] = [
  seed('u-1', 'user@ducker.shop', 'Uma User', 'user', 'active', '2026-01-15'),
  seed('u-2', 'editor@ducker.shop', 'Eddie Editor', 'editor', 'active', '2026-02-01'),
  { ...seed('u-3', 'admin@ducker.shop', 'Ada Admin', 'admin', 'active', '2026-01-02'), totpSecret: 'JBSWY3DPEHPK3PXP' },
  seed('u-4', 'john@test.com', 'John Smith', 'user', 'inactive', '2026-03-10'),
  seed('u-5', 'jane@test.com', 'Jane Doe', 'user', 'active', '2026-03-12'),
  seed('u-6', 'bob@test.com', 'Bob Jones', 'user', 'inactive', '2026-04-02'),
]

// Internal ops page (Basic auth)
export const internalCredentials = { username: 'ops', password: 'quack-ops-123' }

export const discountCodes: Record<string, number> = { DUCK10: 0.1 }

export const shippingMethods = { standard: 4.99, express: 9.99 } as const
export type ShippingMethod = keyof typeof shippingMethods
export const FREE_SHIPPING_FROM = 50

// Test cards, like a payment provider's sandbox
export const declinedCards: Record<string, string> = {
  '4000000000000002': 'card_declined',
  '4000000000009995': 'insufficient_funds',
}

// Deals: 20% off, with live stock pushed over WebSocket
export const deals = products
  .filter((p) => !newArrivals.has(p.id))
  .map((p) => ({
    id: p.id,
    name: p.name,
    price: Math.round(p.price * 80) / 100,
    was: p.price,
  }))
export const initialStock: Record<string, number> = { classic: 12, debug: 3, pirate: 0, astronaut: 7 }

export type Currency = 'GBP' | 'USD' | 'EUR' | 'PLN'
export type JobRole = 'ENGINEER' | 'DESIGNER' | 'MANAGER'

// Careers page: salary bands per country and role
export const salaryBands: { country: string; role: JobRole; currency: Currency; min: number; max: number }[] = [
  { country: 'GB', role: 'ENGINEER', currency: 'GBP', min: 60000, max: 120000 },
  { country: 'GB', role: 'MANAGER', currency: 'GBP', min: 75000, max: 140000 },
  { country: 'US', role: 'DESIGNER', currency: 'USD', min: 70000, max: 130000 },
  { country: 'US', role: 'ENGINEER', currency: 'USD', min: 110000, max: 190000 },
  { country: 'DE', role: 'ENGINEER', currency: 'EUR', min: 65000, max: 110000 },
  { country: 'DE', role: 'DESIGNER', currency: 'EUR', min: 55000, max: 90000 },
  { country: 'PL', role: 'ENGINEER', currency: 'PLN', min: 180000, max: 360000 },
]
