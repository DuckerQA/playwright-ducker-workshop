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
const photos = new Set(['classic', 'debug', 'pirate', 'astronaut', 'flaky', 'hotfix'])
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
export const deliveryEstimates: Record<ShippingMethod, string> = {
  standard: '3-5 business days',
  express: 'Next day delivery',
}
export const FREE_SHIPPING_FROM = 50

// Test cards, like a payment provider's sandbox
export const declinedCards: Record<string, string> = {
  '4000000000000002': 'card_declined',
  '4000000000009995': 'insufficient_funds',
  '4000000000000069': 'expired_card',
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

// Product page: the long story, specs and catalogue stock (deals keep their own live stock above)
export const productDetails: Record<string, { story: string; specs: [string, string][] }> = {
  classic: {
    story: 'The duck that started it all. Put it next to your keyboard and explain the bug out loud, line by line.',
    specs: [
      ['Material', 'Natural rubber'],
      ['Height', '9 cm'],
      ['Squeak', 'Reliable'],
      ['Floats', 'Yes'],
    ],
  },
  debug: {
    story: 'Trained on thousands of stack traces. Nods at the right moments and never says "works on my machine".',
    specs: [
      ['Material', 'Natural rubber'],
      ['Height', '10 cm'],
      ['Squeak', 'On breakpoint'],
      ['Floats', 'Yes'],
    ],
  },
  pirate: {
    story: 'Has seen pipelines sink. Keeps a patch over the eye that looked at the logs for too long.',
    specs: [
      ['Material', 'Natural rubber'],
      ['Height', '11 cm'],
      ['Squeak', 'Arr'],
      ['Floats', 'Mostly'],
    ],
  },
  astronaut: {
    story: 'Certified in zero gravity, where every test is flaky and nobody can hear you scream.',
    specs: [
      ['Material', 'Space-grade rubber'],
      ['Height', '12 cm'],
      ['Squeak', 'Muffled'],
      ['Floats', 'In space'],
    ],
  },
  flaky: {
    story: 'Passes when you watch, fails when you blink. Comes with a retry policy and a lot of excuses.',
    specs: [
      ['Material', 'Natural rubber'],
      ['Height', '10 cm'],
      ['Squeak', 'Intermittent'],
      ['Floats', 'Sometimes'],
    ],
  },
  hotfix: {
    story: 'Merged on Friday at 4:59 pm, straight to production. Bring snacks, you are on call.',
    specs: [
      ['Material', 'Natural rubber'],
      ['Height', '10 cm'],
      ['Squeak', 'Urgent'],
      ['Floats', 'For now'],
    ],
  },
}
export const catalogStock: Record<string, number> = {
  classic: 40,
  debug: 3,
  pirate: 25,
  astronaut: 12,
  flaky: 7,
  hotfix: 2,
}

export interface Review {
  id: string
  productId: string
  author: string
  rating: number
  text: string
  createdAt: string
}

export const seedReviews: Review[] = [
  {
    id: 'r-1',
    productId: 'classic',
    author: 'Ada A.',
    rating: 5,
    text: 'Found a race condition just by explaining it to this duck.',
    createdAt: '2026-02-03',
  },
  {
    id: 'r-2',
    productId: 'debug',
    author: 'Eddie E.',
    rating: 4,
    text: 'Listens well. Never interrupts. Better than most standups.',
    createdAt: '2026-03-14',
  },
  {
    id: 'r-3',
    productId: 'debug',
    author: 'Jane D.',
    rating: 5,
    text: 'Fixed a flaky test in ten minutes. The duck did nothing. Five stars.',
    createdAt: '2026-04-01',
  },
  {
    id: 'r-4',
    productId: 'pirate',
    author: 'Bob J.',
    rating: 3,
    text: 'Sank in the bath on the first run, floated on the retry.',
    createdAt: '2026-04-20',
  },
  {
    id: 'r-5',
    productId: 'flaky',
    author: 'Quinn T.',
    rating: 2,
    text: 'Arrived on Tuesday. Gone on Wednesday. Back on Friday.',
    createdAt: '2026-11-30',
  },
]

// Pickup points for the store finder (/pickup): sorted by distance from the shopper, shown on a map
// Map tiles: OpenStreetMap by default. MAP_TILES overrides the URL template (tests replace the tiles anyway).
export const mapTiles = process.env.MAP_TILES ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const pickupPoints = [
  {
    id: 'waw',
    name: 'Warsaw Duck Pond',
    city: 'Warsaw',
    address: 'Nowy Świat 12',
    hours: 'Mon-Sat 9:00-19:00',
    lat: 52.2297,
    lng: 21.0122,
  },
  {
    id: 'krk',
    name: 'Kraków Quack Corner',
    city: 'Kraków',
    address: 'Floriańska 7',
    hours: 'Mon-Fri 10:00-18:00',
    lat: 50.0647,
    lng: 19.945,
  },
  {
    id: 'ber',
    name: 'Berlin Bath House',
    city: 'Berlin',
    address: 'Alexanderplatz 3',
    hours: 'Mon-Sat 8:00-20:00',
    lat: 52.52,
    lng: 13.405,
  },
  {
    id: 'lon',
    name: 'London Rubber Dock',
    city: 'London',
    address: '21 Canal Walk',
    hours: 'Every day 9:00-17:00',
    lat: 51.5074,
    lng: -0.1278,
  },
  {
    id: 'lis',
    name: 'Lisbon Float Point',
    city: 'Lisbon',
    address: 'Rua Augusta 40',
    hours: 'Tue-Sun 11:00-19:00',
    lat: 38.7223,
    lng: -9.1393,
  },
  {
    id: 'nyc',
    name: 'New York Squeak Hub',
    city: 'New York',
    address: '88 Pier Street',
    hours: 'Every day 8:00-22:00',
    lat: 40.7128,
    lng: -74.006,
  },
]
