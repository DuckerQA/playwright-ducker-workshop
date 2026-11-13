import { test, expect } from '@fixtures'
import { ApiError } from '@api/schemas'

test.describe('API errors', { tag: '@api' }, () => {
  test('a malformed JSON body gets 400 without internals', async ({ request }) => {
    const response = await request.post('/api/cart', {
      headers: { 'content-type': 'application/json' },
      data: '{"productId": "debug",',
    })

    expect(response.status()).toBe(400)
    const text = await response.text()
    const body: unknown = JSON.parse(text)
    // Strict schema: an extra "stack" field fails it
    expect(body).toMatchSchema(ApiError)
    expect(text).not.toMatch(/node_modules|SyntaxError|\bat .+:\d+:\d+/)
  })

  test('an unknown endpoint gets a JSON 404', async ({ request }) => {
    const response = await request.get('/api/does-not-exist')

    expect(response.status()).toBe(404)
    expect(response.headers()['content-type']).toContain('application/json')
    expect(await response.json()).toEqual({ error: 'Not found' })
  })
})
