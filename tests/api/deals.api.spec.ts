import { test, expect } from '@fixtures'
import { DealList } from '@api/schemas'

// The contract behind the mocks: tests/mocking fakes /api/deals with this shape, so check the real API still has it
test.describe('Deals API', { tag: '@api' }, () => {
  test('returns deals in the shape the mocks assume', async ({ newApiContext }) => {
    const api = await newApiContext()
    const response = await api.get('/api/deals?q=')

    await expect(response).toBeOK()
    const body: unknown = await response.json()
    expect(body).toMatchSchema(DealList)
    expect(body).toContainEqual({ id: 'debug', name: 'Debug Duck', price: 11.6, was: 14.5 })
  })
})
