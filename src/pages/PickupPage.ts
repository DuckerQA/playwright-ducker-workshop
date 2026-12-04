import type { Locator, Page } from '@playwright/test'

export class PickupPage {
  readonly page: Page
  readonly useMyLocation: Locator
  readonly city: Locator
  readonly showNearest: Locator
  readonly status: Locator
  readonly points: Locator

  constructor(page: Page) {
    this.page = page
    this.useMyLocation = page.getByRole('button', { name: 'Use my location' })
    this.city = page.getByLabel('Or pick a city')
    this.showNearest = page.getByRole('button', { name: 'Show nearest' })
    this.status = page.getByRole('status')
    this.points = page.getByRole('list', { name: 'Pickup points' }).getByRole('listitem')
  }

  async goto() {
    await this.page.goto('/pickup')
  }
}
