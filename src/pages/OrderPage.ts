import type { Locator, Page } from '@playwright/test'

export class OrderPage {
  readonly page: Page
  readonly heading: Locator
  readonly orderNumber: Locator
  readonly total: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1 })
    this.orderNumber = page.getByTestId('order-number')
    this.total = page.getByTestId('order-total')
  }
}
