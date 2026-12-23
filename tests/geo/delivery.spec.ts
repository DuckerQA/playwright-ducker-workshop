import { test, expect } from '@fixtures'

// The store finder promises a delivery time from the distance to the nearest pickup point. Coordinates alone
// are not enough: without the permission Chromium denies access and the test never reaches Tokyo.
// (The page formats nothing by locale or time zone, so locale/timezoneId would change nothing here.)
test.use({
  geolocation: { latitude: 35.6762, longitude: 139.6503 }, // Tokyo
  permissions: ['geolocation'],
})

test('a shopper in Tokyo is promised international delivery', async ({ pickupPage }) => {
  await pickupPage.goto()
  await pickupPage.useMyLocation.click()

  // Assert the text you expect: not.toHaveText('Delivery: 2-3 days') also passes while nothing is shown yet
  await expect(pickupPage.deliveryEstimate).toHaveText('International delivery: 7-10 days')
})
