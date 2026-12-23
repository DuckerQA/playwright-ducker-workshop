import { test, expect } from '@fixtures'

// Chromium only: without a granted permission Chromium denies geolocation right away, which is the state the
// denied-access test needs. (Firefox and WebKit handle an unanswered permission differently.)
test.describe('Store finder (geolocation)', () => {
  test.describe('with location access', () => {
    test.use({ permissions: ['geolocation'], geolocation: { latitude: 52.2297, longitude: 21.0122 } })

    test('lists the pickup points nearest to the shopper first', async ({ pickupPage }) => {
      await pickupPage.goto()
      await pickupPage.useMyLocation.click()

      await expect(pickupPage.status).toHaveText('Nearest to your location')
      await expect(pickupPage.points.first()).toContainText('Warsaw Duck Pond')
      await expect(pickupPage.points.first()).toContainText('0 km')
      await expect(pickupPage.points.nth(1)).toContainText('Kraków Quack Corner')
    })

    test('a new position gives a new order', async ({ context, pickupPage }) => {
      // Lisbon: a longitude below zero, so swapped coordinates point somewhere else entirely
      await context.setGeolocation({ latitude: 38.7223, longitude: -9.1393 })
      await pickupPage.goto()
      await pickupPage.useMyLocation.click()

      await expect(pickupPage.points.first()).toContainText('Lisbon Float Point')
      await expect(pickupPage.points.last()).toContainText('New York Squeak Hub')
    })

    test('a position that is unavailable (not denied) sends the shopper to the city picker', async ({
      page,
      pickupPage,
    }) => {
      // Permission granted, but no position: Chromium answers with POSITION_UNAVAILABLE (code 2)
      await page.context().setGeolocation(null)
      await pickupPage.goto()
      await pickupPage.useMyLocation.click()

      await expect(pickupPage.status).toHaveText('Location is not available. Pick your city instead.')
      await expect(pickupPage.city).toBeFocused()
    })
  })

  test('access granted after a denial is used on the next try', async ({ page, pickupPage }) => {
    await pickupPage.goto()
    await pickupPage.useMyLocation.click()
    await expect(pickupPage.status).toHaveText('Location is not available. Pick your city instead.')

    // The shopper changes their mind in the browser's site settings
    await page.context().grantPermissions(['geolocation'])
    await page.context().setGeolocation({ latitude: 52.2297, longitude: 21.0122 })
    await pickupPage.useMyLocation.click()

    await expect(pickupPage.status).toHaveText('Nearest to your location')
    await expect(pickupPage.points.first()).toContainText('Warsaw Duck Pond')
  })

  test('without location access the shopper is sent to the city picker', async ({ pickupPage }) => {
    await pickupPage.goto()
    await pickupPage.useMyLocation.click()

    await expect(pickupPage.status).toHaveText('Location is not available. Pick your city instead.')
    await expect(pickupPage.city).toBeFocused()
    await expect(pickupPage.useMyLocation).toBeEnabled()
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('the city picker works on the server', async ({ pickupPage }) => {
      await pickupPage.goto()
      // No JS, no geolocation button: nothing dead on the page
      await expect(pickupPage.useMyLocation).toBeHidden()
      await pickupPage.city.selectOption({ label: 'Berlin' })
      await pickupPage.showNearest.click()

      await expect(pickupPage.status).toHaveText('Nearest to Berlin')
      await expect(pickupPage.points.first()).toContainText('Berlin Bath House')
    })
  })
})
