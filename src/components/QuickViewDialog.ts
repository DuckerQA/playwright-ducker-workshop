import type { Locator } from '@playwright/test'
import { stringsFor, type Strings } from '../locales'

export class QuickViewDialog {
  readonly root: Locator
  readonly title: Locator
  readonly closeButton: Locator
  readonly addToCartButton: Locator
  // Whatever has focus inside the dialog: count 1 = focus is in the dialog
  readonly focused: Locator

  constructor(root: Locator, strings: Strings = stringsFor()) {
    this.root = root
    this.title = root.getByRole('heading')
    this.closeButton = root.getByRole('button', { name: 'Close' })
    this.addToCartButton = root.getByRole('button', { name: strings.addToCart, exact: true })
    this.focused = root.locator(':focus')
  }
}
