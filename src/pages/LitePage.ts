import type { Locator, Page } from '@playwright/test'

// Ducker Lite (/app): keeps its access token in localStorage, not in a cookie
export class LitePage {
  readonly page: Page
  readonly status: Locator

  constructor(page: Page) {
    this.page = page
    this.status = page.getByRole('main').getByRole('status')
  }

  async goto() {
    await this.page.goto('/app')
  }
}
