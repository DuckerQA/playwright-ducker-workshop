import { Router } from 'express'
import { pickupPoints } from '../data.ts'
import { view } from '../http.ts'
import { pickupPage } from '../views/pickup.ts'

// Great-circle distance in km (haversine)
function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(a)))
}

export function nearest(lat: number, lng: number) {
  return pickupPoints
    .map((p) => ({ ...p, distanceKm: distanceKm(lat, lng, p.lat, p.lng) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

// Pickup points API, mounted under /api
export const pickupApi = Router()

pickupApi.get('/pickup-points', (req, res) => {
  // Number('') is 0: a blank value must not become the Gulf of Guinea
  const coordinate = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN)
  const lat = coordinate(req.query.lat)
  const lng = coordinate(req.query.lng)
  const details = [
    ...(lat >= -90 && lat <= 90 ? [] : [{ field: 'lat', message: 'Must be from -90 to 90' }]),
    ...(lng >= -180 && lng <= 180 ? [] : [{ field: 'lng', message: 'Must be from -180 to 180' }]),
  ]
  if (details.length) {
    res.status(400).json({ error: 'Validation failed', details })
    return
  }
  res.json(nearest(lat, lng))
})

// Store finder page. Without JS (or without location access) the city picker does the same on the server.
export const pickupPages = Router()

pickupPages.get('/pickup', (req, res) => {
  const city = pickupPoints.find((p) => p.id === req.query.city)
  res.send(pickupPage(view(req), city ? { from: city.city, points: nearest(city.lat, city.lng) } : undefined))
})
