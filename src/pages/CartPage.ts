import type { Locator, Page } from '@playwright/test'

export class CartPage {
  readonly page: Page
  readonly items: Locator
  readonly total: Locator
  readonly emptyMessage: Locator

  constructor(page: Page) {
    this.page = page
    // Only tbody rows are items; the header and the Total row are not
    this.items = page.locator('tbody').getByRole('row')
    this.total = page.getByTestId('cart-total')
    this.emptyMessage = page.getByText('Your cart is empty.')
  }

  async goto() {
    await this.page.goto('/cart')
  }

  item(productName: string) {
    return this.items.filter({ has: this.page.getByRole('rowheader', { name: productName }) })
  }
}
