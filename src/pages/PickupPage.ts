import type { Locator, Page } from '@playwright/test'

export class PickupPage {
  readonly page: Page
  readonly useMyLocation: Locator
  readonly city: Locator
  readonly showNearest: Locator
  readonly status: Locator
  readonly points: Locator
  readonly map: Locator
  readonly details: Locator
  readonly deliveryEstimate: Locator

  constructor(page: Page) {
    this.page = page
    this.useMyLocation = page.getByRole('button', { name: 'Use my location' })
    this.city = page.getByLabel('Or pick a city')
    this.showNearest = page.getByRole('button', { name: 'Show nearest' })
    this.status = page.getByRole('status')
    this.points = page.getByRole('list', { name: 'Pickup points' }).getByRole('listitem')
    this.map = page.getByRole('region', { name: 'Map of pickup points' })
    this.details = page.getByRole('region', { name: 'Selected pickup point' })
    this.deliveryEstimate = page.getByTestId('delivery-estimate')
  }

  async goto() {
    await this.page.goto('/pickup')
  }

  // The same name appears twice: a pin on the map and a button in the list
  pin(name: string) {
    return this.map.getByRole('button', { name, exact: true })
  }

  choose(name: string) {
    return this.points.getByRole('button', { name, exact: true })
  }
}
