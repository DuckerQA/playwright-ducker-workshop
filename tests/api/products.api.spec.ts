import { test, expect } from '@fixtures'
import { Cart, ProductList } from '@api/schemas'

test.describe('Shop API', { tag: '@api' }, () => {
  test('GET /api/products returns products in the documented shape', async ({ request }) => {
    const response = await request.get('/api/products')

    await expect(response).toBeOK()
    // json() returns `any`, which hides typos and disables custom matchers. Treat it as unknown and validate.
    const body: unknown = await response.json()
    expect(body).toMatchSchema(ProductList)
  })

  test('POST /api/cart rejects an unknown product', async ({ request }) => {
    const response = await request.post('/api/cart', { data: { productId: 'no-such-duck' } })
    expect(response.status()).toBe(400)
  })

  test('POST /api/cart stores the item', async ({ request }) => {
    const response = await request.post('/api/cart', { data: { productId: 'classic', quantity: 2 } })

    expect(response.status()).toBe(201)
    const body: unknown = await response.json()
    expect(body).toMatchSchema(Cart)
    expect(body).toEqual({ items: [{ productId: 'classic', quantity: 2 }] })

    // The echo is not proof: read the cart back (same context, same cart cookie)
    const stored: unknown = await (await request.get('/api/cart')).json()
    expect(stored).toEqual({ items: [{ productId: 'classic', quantity: 2 }] })
  })
})
