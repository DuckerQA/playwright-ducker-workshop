import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'

// Real bugs found in the shop itself (not seeded ones). Each test here failed before its fix.
test.describe('API robustness', { tag: '@api' }, () => {
  for (const fail of ['1000', '404.5', 'abc', '200']) {
    test(`?fail=${fail} is rejected with 400 and the server stays up`, async ({ request }) => {
      const response = await request.get(`/api/products?fail=${fail}`)
      expect(response.status()).toBe(400)
      // Before the fix, res.status(1000) threw inside a timer and killed the process
      await expect(await request.get('/api/health')).toBeOK()
    })
  }

  test('?fail=503 still simulates an outage', async ({ request }) => {
    const response = await request.get('/api/products?fail=503')
    expect(response.status()).toBe(503)
    expect(await response.json()).toEqual({ error: 'Simulated 503' })
  })

  for (const delay of ['-1', '10001', 'soon']) {
    test(`?delay=${delay} is rejected with 400`, async ({ request }) => {
      expect((await request.get(`/api/products?delay=${delay}`)).status()).toBe(400)
    })
  }

  test('a malformed cookie does not break the shop', async ({ request }) => {
    const headers = { cookie: 'cart=%E0%A4%A' }
    await expect(await request.get('/', { headers })).toBeOK()
    await expect(await request.get('/api/cart', { headers })).toBeOK()
  })

  test('the cart and checkout agree on the quantity limit', async ({ request }) => {
    expect((await request.post('/api/cart', { data: { productId: 'debug', quantity: 99 } })).status()).toBe(201)
    expect((await request.post('/api/cart', { data: { productId: 'debug', quantity: 100 } })).status()).toBe(400)
  })

  test('a card number typed with spaces is accepted', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()
    const response = await api.request.post('/api/orders', { data: buildOrder({ cardNumber: '4242 4242 4242 4242' }) })
    expect(response.status()).toBe(201)
  })
})
