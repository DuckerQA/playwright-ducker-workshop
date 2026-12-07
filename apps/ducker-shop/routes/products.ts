import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { body, requireApi, requirePage, userOf, view } from '../http.ts'
import { addReview, findProduct, ratingOf, reviewsOf, validateReview } from '../store.ts'
import { productNotFound, productPage, type ReviewForm } from '../views/product.ts'

// Product page and its reviews form
export const productPages = Router()

function renderProduct(req: Parameters<typeof view>[0], productId: string, form?: ReviewForm) {
  const product = findProduct(productId)
  if (!product) return undefined
  const added = Number(req.query.added)
  return productPage(view(req), product, {
    reviews: reviewsOf(product.id),
    rating: ratingOf(product.id),
    added: Number.isInteger(added) && added > 0 ? added : undefined,
    form,
    origin: `${req.protocol}://${req.get('host') ?? 'localhost'}`,
  })
}

productPages.get('/products/:id', (req, res) => {
  const html = renderProduct(req, req.params.id)
  if (!html) {
    // Seeded bug: the missing product is dereferenced instead of answering 404
    if (bugs.has('product-404-crash')) throw new TypeError(`Cannot read properties of undefined (reading 'name')`)
    res.status(404).send(productNotFound(view(req)))
    return
  }
  res.send(html)
})

productPages.post('/products/:id/reviews', requirePage(), (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) {
    res.status(404).send(productNotFound(view(req)))
    return
  }
  const { details, rating, text } = validateReview(body(req))
  if (details.length) {
    const form = { errors: details, rating: Number.isInteger(rating) ? rating : undefined, text }
    res.status(400).send(renderProduct(req, product.id, form))
    return
  }
  addReview(userOf(res), product.id, rating, text)
  res.redirect(303, `/products/${product.id}#reviews`)
})

// Reviews API, mounted under /api
export const productsApi = Router()

productsApi.get('/products/:id/reviews', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  res.json({ productId: product.id, ...ratingOf(product.id), reviews: reviewsOf(product.id) })
})

productsApi.post('/products/:id/reviews', requireApi(), (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  const { details, rating, text } = validateReview(body(req))
  if (details.length) {
    res.status(400).json({ error: 'Validation failed', details })
    return
  }
  const review = addReview(userOf(res), product.id, rating, text)
  res.status(201).location(`/api/products/${product.id}/reviews`).json(review)
})
