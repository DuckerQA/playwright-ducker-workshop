import { test, expect } from '@fixtures'
import { ApiError, Order } from '@api/schemas'
import { buildOrder, TEST_CARDS, type OrderInput } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.describe('Orders API', { tag: '@api' }, () => {
  test('creates an order that can be read back', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()

    const response = await api.request.post('/api/orders', { data: buildOrder() })

    // 201 + the body, not just "2xx": a 200 { processed: false } is a failure
    expect(response.status()).toBe(201)
    const body: unknown = await response.json()
    expect(body).toMatchSchema(Order)
    const order = Order.parse(body)
    expect(response.headers()['location']).toBe(`/api/orders/${order.id}`)

    expect(await (await api.request.get(`/api/orders/${order.id}`)).json()).toEqual(order)
    expect(await (await api.request.get('/api/orders')).json()).toEqual([order])
  })

  test.describe('pricing is calculated by the server', () => {
    const cases = [
      { case: 'one item, standard shipping', items: [['debug', 1]], method: 'standard', code: undefined, total: 19.49 },
      {
        case: 'DUCK10 takes 10% off the subtotal',
        items: [['debug', 2]],
        method: 'standard',
        code: 'DUCK10',
        total: 31.09,
      },
      {
        case: 'free standard shipping from $50',
        items: [['astronaut', 3]],
        method: 'standard',
        code: undefined,
        total: 59.97,
      },
      { case: 'express is never free', items: [['astronaut', 3]], method: 'express', code: undefined, total: 69.96 },
      {
        case: 'discount code is case-insensitive',
        items: [['astronaut', 3]],
        method: 'standard',
        code: 'duck10',
        total: 53.97,
      },
    ] as const

    for (const { case: name, items, method, code, total } of cases) {
      test(name, async ({ newCustomerApi }) => {
        const { api } = await newCustomerApi()
        const order = await api.createOrder(
          buildOrder({
            items: items.map(([productId, quantity]) => ({ productId, quantity })),
            shippingMethod: method,
            discountCode: code,
          }),
        )
        expect(order.total).toBe(total)
        expect(order.total).toBeCloseTo(order.subtotal - order.discount + order.shipping, 2)
      })
    }
  })

  test('ignores a unit price sent by the client', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()

    const order = await api.createOrder(buildOrder({ items: [{ productId: 'debug', quantity: 1, unitPrice: 0.01 }] }))

    expect(order.items[0]?.unitPrice).toBe(14.5)
    expect(order.total).toBe(19.49)
  })

  test('a declined card returns 402 and creates no order', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()

    const response = await api.request.post('/api/orders', { data: buildOrder({ cardNumber: TEST_CARDS.declined }) })

    expect(response.status()).toBe(402)
    expect(await response.json()).toEqual({ error: 'Payment declined', code: 'card_declined' })
    expect(await (await api.request.get('/api/orders')).json()).toEqual([])
  })

  test.describe('validation', () => {
    const invalid: { case: string; patch: Partial<OrderInput>; field: string }[] = [
      { case: 'quantity 0', patch: { items: [{ productId: 'debug', quantity: 0 }] }, field: 'items[0].quantity' },
      {
        case: 'unknown product',
        patch: { items: [{ productId: 'golden-duck', quantity: 1 }] },
        field: 'items[0].productId',
      },
      { case: 'delivery date today', patch: { deliveryDate: isoDateFromToday(0) }, field: 'deliveryDate' },
      { case: 'delivery date too far', patch: { deliveryDate: isoDateFromToday(45) }, field: 'deliveryDate' },
      { case: 'unsupported currency', patch: { currency: 'EUR' }, field: 'currency' },
      { case: 'unknown discount code', patch: { discountCode: 'FREEDUCKS' }, field: 'discountCode' },
      {
        case: 'blank address',
        patch: { shippingAddress: { name: 'Q', address: ' ' } },
        field: 'shippingAddress.address',
      },
    ]

    for (const { case: name, patch, field } of invalid) {
      test(`rejects ${name}`, async ({ newCustomerApi }) => {
        const { api } = await newCustomerApi()

        const response = await api.request.post('/api/orders', { data: buildOrder(patch) })

        expect(response.status()).toBe(400)
        const body: unknown = await response.json()
        expect(body).toMatchSchema(ApiError)
        expect(body).toMatchObject({ details: [expect.objectContaining({ field })] })
      })
    }
  })

  test.describe('authorization', () => {
    test("a customer cannot read another customer's order", async ({ newCustomerApi, adminApi }) => {
      const alice = await newCustomerApi()
      const bob = await newCustomerApi()
      const order = await alice.api.createOrder(buildOrder())

      // 404, not 403: the API must not even confirm the order exists
      const response = await bob.api.request.get(`/api/orders/${order.id}`)
      expect(response.status()).toBe(404)
      expect(await (await bob.api.request.get('/api/orders')).json()).toEqual([])

      // Admins can, for support cases
      await expect(await adminApi.request.get(`/api/orders/${order.id}`)).toBeOK()
    })

    test('anonymous requests get 401', async ({ request }) => {
      expect((await request.post('/api/orders', { data: buildOrder() })).status()).toBe(401)
      expect((await request.get('/api/orders')).status()).toBe(401)
    })
  })
})
