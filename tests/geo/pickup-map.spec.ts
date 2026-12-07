import { test, expect } from '@fixtures'

// Map tiles are served from tests/data/map-tile.png by an auto fixture (src/fixtures/guards.ts):
// no test depends on, or loads, the OpenStreetMap tile server.
test.describe('Pickup map', () => {
  test('shows a pin for every pickup point', async ({ pickupPage }) => {
    await pickupPage.goto()

    // Leaflet renders pins as keyboard-focusable buttons named after the point: one per point, each named right
    await expect(pickupPage.map).toMatchAriaSnapshot(`
      - region "Map of pickup points":
        - button "Warsaw Duck Pond"
        - button "Kraków Quack Corner"
        - button "Berlin Bath House"
        - button "London Rubber Dock"
        - button "Lisbon Float Point"
        - button "New York Squeak Hub"
    `)
    await expect(pickupPage.points).toHaveText([
      'Warsaw Duck Pond',
      'Kraków Quack Corner',
      'Berlin Bath House',
      'London Rubber Dock',
      'Lisbon Float Point',
      'New York Squeak Hub',
    ])
  })

  test('clicking a pin shows that point, not another one', async ({ pickupPage }) => {
    await pickupPage.goto()
    await pickupPage.pin('Berlin Bath House').click()

    await expect(pickupPage.details).toBeVisible()
    await expect(pickupPage.details.getByRole('heading')).toHaveText('Berlin Bath House')
    await expect(pickupPage.details).toContainText('Alexanderplatz 3, Berlin')
    // The list agrees with the map
    await expect(pickupPage.choose('Berlin Bath House')).toHaveAttribute('aria-pressed', 'true')
  })

  // Leaflet fires 'click' for mouse only: a pin that listens to clicks alone can't be used from the keyboard
  for (const key of ['Enter', 'Space']) {
    test(`a pin works from the keyboard too (${key})`, async ({ page, pickupPage }) => {
      await pickupPage.goto()
      await pickupPage.pin('Lisbon Float Point').focus()
      await page.keyboard.press(key)

      await expect(pickupPage.details.getByRole('heading')).toHaveText('Lisbon Float Point')
    })
  }

  test('choosing a point in the list shows its details', async ({ pickupPage }) => {
    await pickupPage.goto()
    await pickupPage.choose('New York Squeak Hub').click()

    await expect(pickupPage.details.getByRole('heading')).toHaveText('New York Squeak Hub')
    await expect(pickupPage.details).toContainText('Every day 8:00-22:00')
  })

  test('the map credits OpenStreetMap, as its licence requires', async ({ pickupPage }) => {
    await pickupPage.goto()
    await expect(pickupPage.map.getByRole('link', { name: 'OpenStreetMap' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
    )
  })
})
