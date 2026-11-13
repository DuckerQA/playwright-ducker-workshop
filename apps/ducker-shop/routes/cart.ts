import { randomUUID } from 'node:crypto'
import type { Request, Response } from 'express'
import { bugs } from '../bugs.ts'
import { cookies } from '../http.ts'
import { carts, findProduct } from '../store.ts'
import type { CartLine } from '../views/shop.ts'

// The id of a cart created during this request is kept in res.locals until the cookie round-trips
function cartId(req: Request, res?: Response) {
  return (res?.locals.cartId as string | undefined) ?? cookies(req).cart_id
}

function cartFor(req: Request, res: Response) {
  let id = cartId(req, res)
  if (!id || !carts.has(id)) {
    id = randomUUID()
    carts.set(id, new Map())
    res.locals.cartId = id
    res.cookie('cart_id', id, { httpOnly: true, sameSite: 'lax', path: '/' })
  }
  return carts.get(id)!
}

export function addToCart(req: Request, res: Response, productId: unknown, quantity = 1) {
  const product = findProduct(productId)
  if (!product) return undefined
  const cart = cartFor(req, res)
  if (!bugs.has('cart-noop')) cart.set(product.id, (cart.get(product.id) ?? 0) + quantity)
  return product
}

const cartOf = (req: Request, res?: Response) => carts.get(cartId(req, res) ?? '') ?? new Map<string, number>()

export const cartItems = (req: Request, res?: Response) =>
  [...cartOf(req, res)].map(([productId, quantity]) => ({ productId, quantity }))

export const cartLines = (req: Request): CartLine[] =>
  [...cartOf(req)].flatMap(([id, quantity]) => {
    const product = findProduct(id)
    return product ? [{ product, quantity }] : []
  })

export function clearCart(req: Request) {
  carts.delete(cookies(req).cart_id ?? '')
}
