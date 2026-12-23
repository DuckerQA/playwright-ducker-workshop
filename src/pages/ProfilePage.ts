import type { Locator, Page } from '@playwright/test'

export class ProfilePage {
  readonly page: Page
  readonly email: Locator
  readonly displayName: Locator
  readonly roleBadge: Locator

  constructor(page: Page) {
    this.page = page
    this.email = page.getByLabel('Email')
    this.displayName = page.getByLabel('Display name')
    this.roleBadge = page.getByTestId('role-badge')
  }

  async goto() {
    await this.page.goto('/account/profile')
  }
}
