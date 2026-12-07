import type { Locator } from '@playwright/test'
import { stringsFor, type Strings } from '../locales'

export class SiteHeader {
  readonly root: Locator
  readonly cartCount: Locator
  readonly cartLink: Locator
  readonly loginLink: Locator
  readonly logoutButton: Locator
  readonly usersLink: Locator
  readonly dealsLink: Locator
  // Mobile only: nav.js shows it below 720px
  readonly menuButton: Locator

  constructor(root: Locator, strings: Strings = stringsFor()) {
    this.root = root
    this.cartCount = root.getByTestId('cart-count')
    this.cartLink = root.getByRole('link', { name: new RegExp(`^${strings.cart}`) })
    this.loginLink = root.getByRole('link', { name: 'Log in' })
    this.logoutButton = root.getByRole('button', { name: 'Log out' })
    this.usersLink = root.getByRole('link', { name: 'Users' })
    this.dealsLink = root.getByRole('link', { name: 'Deals' })
    this.menuButton = root.getByRole('button', { name: 'Menu' })
  }
}
