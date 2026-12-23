import type { APIRequestContext } from '@playwright/test'
import { test as shopTest, expect, env } from '@fixtures'

// @demo: proof for the stop-writing-helpers article. A worker-scoped fixture is shared by every test in the
// worker, so whatever one test changes, the next one gets. The shop keys the cart by a cookie, and an API
// context keeps its cookies: a worker-scoped API context is a shared cart.
const test = shopTest.extend<Record<never, never>, { sharedApi: APIRequestContext }>({
  sharedApi: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.baseURL })
      await use(context)
      await context.dispose()
    },
    { scope: 'worker' },
  ],
})

test.describe('Worker scope', { tag: '@demo' }, () => {
  // Serial: one worker, in this order, which is exactly what makes the leak reproducible
  test.describe.configure({ mode: 'serial' })

  test('one test adds a duck to the cart of a worker-scoped API context...', async ({ sharedApi }) => {
    const response = await sharedApi.post('/api/cart', { data: { productId: 'debug' } })

    expect(await response.json()).toEqual({ items: [{ productId: 'debug', quantity: 1 }] })
  })

  test('...and the next test in that worker starts with it', async ({ sharedApi }) => {
    const response = await sharedApi.get('/api/cart')

    expect(await response.json()).toEqual({ items: [{ productId: 'debug', quantity: 1 }] })
  })

  test('the test-scoped request fixture starts with an empty cart', async ({ request }) => {
    const response = await request.get('/api/cart')

    expect(await response.json()).toEqual({ items: [] })
  })
})
