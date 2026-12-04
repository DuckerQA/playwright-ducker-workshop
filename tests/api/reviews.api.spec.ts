import { test, expect } from '@fixtures'
import { ApiError, Review, ReviewList } from '@api/schemas'

test.describe('Reviews API', { tag: '@api' }, () => {
  test('GET returns the reviews and a rating summary in the documented shape', async ({ request }) => {
    const response = await request.get('/api/products/debug/reviews')

    await expect(response).toBeOK()
    const body: unknown = await response.json()
    expect(body).toMatchSchema(ReviewList)
  })

  test('an unknown product answers 404', async ({ request }) => {
    expect((await request.get('/api/products/no-such-duck/reviews')).status()).toBe(404)
  })

  test('posting needs a logged-in customer', async ({ request }) => {
    const response = await request.post('/api/products/debug/reviews', { data: { rating: 5, text: 'Anonymous' } })
    expect(response.status()).toBe(401)
  })

  test('a valid review is created and listed', async ({ newCustomerApi }, testInfo) => {
    const { api, user } = await newCustomerApi()
    const text = `API review ${testInfo.testId}`

    const response = await api.request.post('/api/products/classic/reviews', { data: { rating: 3, text } })
    expect(response.status()).toBe(201)
    const review = Review.parse(await response.json())
    expect(review).toMatchObject({ productId: 'classic', author: user.name, rating: 3, text })

    const list = ReviewList.parse(await (await api.request.get('/api/products/classic/reviews')).json())
    expect(list.reviews).toContainEqual(review)
  })

  const invalid = [
    { case: 'rating 0', data: { rating: 0, text: 'Too low' }, field: 'rating' },
    { case: 'rating 6', data: { rating: 6, text: 'Too high' }, field: 'rating' },
    { case: 'rating 2.5', data: { rating: 2.5, text: 'Half a star' }, field: 'rating' },
    { case: 'rating as a word', data: { rating: 'five', text: 'Words' }, field: 'rating' },
    { case: 'no rating', data: { text: 'No stars' }, field: 'rating' },
    { case: 'text too short', data: { rating: 4, text: 'ok' }, field: 'text' },
    { case: 'text too long', data: { rating: 4, text: 'q'.repeat(501) }, field: 'text' },
  ]
  for (const { case: name, data, field } of invalid) {
    test(`refuses ${name}`, async ({ newCustomerApi }) => {
      const { api } = await newCustomerApi()
      const response = await api.request.post('/api/products/pirate/reviews', { data })

      expect(response.status()).toBe(400)
      const body = ApiError.parse(await response.json())
      expect(body.details?.map((d) => d.field)).toContain(field)
    })
  }
})
