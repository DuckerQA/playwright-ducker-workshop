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
  // The brand link: the duck badge plus the shop name
  readonly logo: Locator
  // Mobile only: nav.js shows it below 720px
  readonly menuButton: Locator
  // A <details> disclosure: <summary> has no ARIA role to look it up by. getByText alone would land on the
  // visually hidden span inside it, which can't be clicked
  readonly languageMenu: Locator

  constructor(root: Locator, strings: Strings = stringsFor()) {
    this.root = root
    this.cartCount = root.getByTestId('cart-count')
    this.cartLink = root.getByRole('link', { name: new RegExp(`^${strings.cart}`) })
    this.loginLink = root.getByRole('link', { name: 'Log in' })
    this.logoutButton = root.getByRole('button', { name: 'Log out' })
    this.usersLink = root.getByRole('link', { name: 'Users' })
    this.dealsLink = root.getByRole('link', { name: 'Deals' })
    this.logo = root.getByRole('link', { name: 'Ducker Shop' })
    this.menuButton = root.getByRole('button', { name: 'Menu' })
    this.languageMenu = root.locator('summary').filter({ hasText: 'change language' })
  }

  language(name: string) {
    return this.root.getByRole('link', { name, exact: true })
  }
}
