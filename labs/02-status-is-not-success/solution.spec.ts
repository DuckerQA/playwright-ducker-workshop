import { test, expect } from '@fixtures'
import { Order } from '@api/schemas'
import { buildOrder } from '@factories/order'

test('a customer can place an order through the API', async ({ newCustomerApi }) => {
  const { api } = await newCustomerApi()

  const response = await api.request.post('/api/orders', { data: buildOrder() })

  expect(response.status()).toBe(201)
  const body: unknown = await response.json()
  expect(body).toMatchSchema(Order)
  // The real proof: the order exists on the server
  const { id } = Order.parse(body)
  await expect(await api.request.get(`/api/orders/${id}`)).toBeOK()
})
