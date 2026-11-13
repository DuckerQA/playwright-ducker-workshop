import type { Locator, Page } from '@playwright/test'
import { ExportPanel } from '@components/ExportPanel'
import { SiteHeader } from '@components/SiteHeader'

export class AccountPage {
  readonly page: Page
  readonly header: SiteHeader
  readonly heading: Locator
  readonly details: Locator
  readonly widgets: { orders: Locator; spent: Locator; role: Locator; memberSince: Locator }
  readonly orderRows: Locator
  readonly exports: ExportPanel

  constructor(page: Page) {
    this.page = page
    this.header = new SiteHeader(page.getByRole('banner'))
    this.heading = page.getByRole('heading', { level: 1 })
    this.details = page.getByTestId('profile')
    this.widgets = {
      orders: page.getByTestId('widget-orders'),
      spent: page.getByTestId('widget-spent'),
      role: page.getByTestId('widget-role'),
      memberSince: page.getByTestId('widget-member-since'),
    }
    this.orderRows = page.getByRole('table', { name: 'Your orders' }).locator('tbody').getByRole('row')
    this.exports = new ExportPanel(page.getByRole('region', { name: 'Exports' }))
  }

  async goto() {
    await this.page.goto('/account')
  }

  order(orderId: string) {
    return this.orderRows.filter({ has: this.page.getByRole('link', { name: orderId }) })
  }
}
