import type { Locator } from '@playwright/test'
import { stringsFor, type Strings } from '../locales'

export class ProductCard {
  readonly root: Locator
  readonly name: Locator
  readonly price: Locator
  readonly image: Locator
  readonly addToCartButton: Locator
  readonly quickViewButton: Locator

  constructor(root: Locator, strings: Strings = stringsFor()) {
    this.root = root
    this.name = root.getByRole('heading')
    this.price = root.locator('.price')
    this.image = root.getByRole('img')
    this.addToCartButton = root.getByRole('button', { name: strings.addToCart })
    this.quickViewButton = root.getByRole('button', { name: /^Quick view/ })
  }

  async addToCart() {
    await this.addToCartButton.click()
  }
}
