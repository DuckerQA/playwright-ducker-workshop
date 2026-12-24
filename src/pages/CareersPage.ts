import type { Locator, Page } from '@playwright/test'

export class CareersPage {
  readonly page: Page
  readonly bandRows: Locator
  readonly status: Locator

  constructor(page: Page) {
    this.page = page
    this.bandRows = page.getByRole('table', { name: 'Salary bands' }).locator('tbody').getByRole('row')
    this.status = page.getByRole('main').getByRole('status')
  }

  async goto() {
    await this.page.goto('/careers')
  }
}
