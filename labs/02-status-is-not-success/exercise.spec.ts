import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'

test('a customer can place an order through the API', async ({ newCustomerApi }) => {
  const { api } = await newCustomerApi()

  const response = await api.request.post('/api/orders', { data: buildOrder() })

  expect(response.ok()).toBe(true)
})
