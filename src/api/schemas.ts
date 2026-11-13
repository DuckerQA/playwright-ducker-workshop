import { z } from 'zod'

export const Product = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().positive(),
  color: z.string(),
})
export const ProductList = z.array(Product).nonempty()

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

export const SalaryCase = z.object({
  id: z.string().regex(/^SAL-\d{3}$/),
  role: z.enum(['ENGINEER', 'DESIGNER', 'MANAGER']),
  country: z.string().length(2),
  currency: z.enum(['GBP', 'USD', 'EUR', 'PLN']),
  expectedMin: z.number().int().positive(),
  expectedMax: z.number().int().positive(),
})

export type Product = z.infer<typeof Product>
export type User = z.infer<typeof User>
export type Order = z.infer<typeof Order>
