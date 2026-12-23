import { z } from 'zod'

export const Product = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().positive(),
  color: z.string(),
})
export const ProductList = z.array(Product).nonempty()

// The shape every deals mock in tests/mocking assumes. If the API drifts, this fails and the mocks don't.
export const Deal = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().positive(),
  was: z.number().positive(),
})
export const DealList = z.array(Deal)

export const User = z.strictObject({
  id: z.string(),
  email: z.email(),
  name: z.string(),
  role: z.enum(['user', 'editor', 'admin']),
  status: z.enum(['active', 'inactive']),
  plan: z.enum(['free', 'premium']),
  createdAt: z.iso.date(),
})
export const UserList = z.array(User)

export const Cart = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })),
})

const Money = z.number().nonnegative().multipleOf(0.01)

export const Order = z.strictObject({
  id: z.string().regex(/^DO-[A-Z0-9]{8}$/),
  status: z.literal('confirmed'),
  items: z
    .array(
      z.object({ productId: z.string(), name: z.string(), quantity: z.number().int().positive(), unitPrice: Money }),
    )
    .nonempty(),
  currency: z.literal('USD'),
  shippingMethod: z.enum(['standard', 'express']),
  deliveryDate: z.iso.date(),
  shippingAddress: z.object({ name: z.string(), address: z.string() }),
  discountCode: z.string().nullable(),
  subtotal: Money,
  discount: Money,
  shipping: Money,
  total: Money,
  createdAt: z.iso.datetime(),
})

// Error bodies: a message, maybe a request id, and NOTHING internal
export const ApiError = z.strictObject({
  error: z.string(),
  code: z.string().optional(),
  requestId: z.uuid().optional(),
  details: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
})

export const ExportJob = z.strictObject({
  id: z.string().regex(/^EX-[A-Z0-9]{8}$/),
  format: z.enum(['csv', 'pdf']),
  status: z.enum(['queued', 'processing', 'completed']),
  downloadUrl: z.string().nullable(),
})

export const Review = z.strictObject({
  id: z.string().regex(/^r-[a-z0-9-]+$/),
  productId: z.string(),
  author: z.string(),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(3).max(500),
  createdAt: z.iso.date(),
})

export const ReviewList = z
  .strictObject({
    productId: z.string(),
    average: z.number().min(1).max(5).nullable(),
    count: z.number().int().nonnegative(),
    reviews: z.array(Review),
  })
  .refine((list) => list.count > 0 === (list.average !== null), 'average must be set exactly when there are reviews')
  .refine((list) => list.count === list.reviews.length, 'count must match the reviews')

// schema.org Product as the product page embeds it (JSON-LD). Price is a string, as schema.org recommends.
export const ProductJsonLd = z.object({
  '@type': z.literal('Product'),
  sku: z.string(),
  name: z.string(),
  description: z.string(),
  image: z.string(),
  offers: z.object({ price: z.union([z.string(), z.number()]), priceCurrency: z.string(), availability: z.url() }),
  aggregateRating: z.object({ ratingValue: z.number(), reviewCount: z.number().int() }).optional(),
})

export const SalaryCase = z
  .object({
    id: z.string().regex(/^SAL-\d{3}$/),
    role: z.enum(['ENGINEER', 'DESIGNER', 'MANAGER']),
    country: z.string().regex(/^[A-Z]{2}$/), // The format only (two capitals), not whether the country exists
    currency: z.enum(['GBP', 'USD', 'EUR', 'PLN']),
    expectedMin: z.number().int().positive(),
    expectedMax: z.number().int().positive(),
  })
  // A band whose min is not below its max is a typo in the data, not a test case
  .refine((c) => c.expectedMin < c.expectedMax, { error: 'expectedMin must be below expectedMax' })

// An empty array ([]) would collect zero tests, and the run would still be green. Two rows with one ID still get different
// titles (the role is in the title), so Playwright won't object: check both here
export const SalaryCases = z
  .array(SalaryCase)
  .min(1, { error: 'No salary cases' })
  .refine((cases) => new Set(cases.map((c) => c.id)).size === cases.length, { error: 'Duplicate case id' })

export type Product = z.infer<typeof Product>
export type User = z.infer<typeof User>
export type SalaryCase = z.infer<typeof SalaryCase>
export type Order = z.infer<typeof Order>
