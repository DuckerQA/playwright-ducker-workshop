import { test, expect } from '@fixtures'
import { z } from 'zod'
import { ApiError } from '@api/schemas'

const PickupPoints = z.array(
  z.strictObject({
    id: z.string(),
    name: z.string(),
    city: z.string(),
    address: z.string(),
    hours: z.string(),
    lat: z.number(),
    lng: z.number(),
    distanceKm: z.number().int().nonnegative(),
  }),
)

test.describe('Pickup points API', { tag: '@api' }, () => {
  test('sorts points by distance from the given position', async ({ request }) => {
    const response = await request.get('/api/pickup-points', { params: { lat: 51.5, lng: -0.12 } })
    await expect(response).toBeOK()
    const points = PickupPoints.parse(await response.json())

    expect(points[0]!.city).toBe('London')
    const distances = points.map((p) => p.distanceKm)
    expect(distances).toEqual([...distances].sort((a, b) => a - b))
  })

  const invalid: { case: string; params: Record<string, string | number>; fields: string[] }[] = [
    { case: 'no coordinates', params: {}, fields: ['lat', 'lng'] },
    { case: 'latitude 91', params: { lat: 91, lng: 0 }, fields: ['lat'] },
    { case: 'longitude -181', params: { lat: 0, lng: -181 }, fields: ['lng'] },
    { case: 'not a number', params: { lat: 'north', lng: 0 }, fields: ['lat'] },
    // Number('') is 0: blank must not mean the equator
    { case: 'blank values', params: { lat: '', lng: ' ' }, fields: ['lat', 'lng'] },
  ]
  for (const { case: name, params, fields } of invalid) {
    test(`refuses ${name}`, async ({ request }) => {
      const response = await request.get('/api/pickup-points', { params })
      expect(response.status()).toBe(400)
      expect(ApiError.parse(await response.json()).details?.map((d) => d.field)).toEqual(fields)
    })
  }
})
