import type { Locator, Page } from '@playwright/test'

export class WishlistPage {
  readonly page: Page
  readonly status: Locator
  readonly items: Locator

  constructor(page: Page) {
    this.page = page
    // Filled in by wishlist.js from IndexedDB: "1 saved duck", "Your wishlist is empty"
    this.status = page.getByRole('status')
    this.items = page.getByRole('list', { name: 'Saved ducks' })
  }

  async goto() {
    await this.page.goto('/wishlist')
  }
}
