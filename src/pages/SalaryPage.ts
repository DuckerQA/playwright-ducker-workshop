import type { Locator, Page } from '@playwright/test'

export class SalaryPage {
  readonly page: Page
  readonly min: Locator
  readonly max: Locator
  readonly currency: Locator

  constructor(page: Page) {
    this.page = page
    this.min = page.getByTestId('salary-min')
    this.max = page.getByTestId('salary-max')
    this.currency = page.getByTestId('currency')
  }

  async goto(country: string, role: string) {
    await this.page.goto(`/careers/salary/${country}/${role}`)
  }
}
