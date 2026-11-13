import type { Locator } from '@playwright/test'

export class DealCard {
  readonly root: Locator
  readonly name: Locator
  readonly price: Locator
  readonly stock: Locator

  constructor(root: Locator) {
    this.root = root
    this.name = root.getByRole('heading')
    this.price = root.locator('.price')
    this.stock = root.getByTestId('stock')
  }
}
