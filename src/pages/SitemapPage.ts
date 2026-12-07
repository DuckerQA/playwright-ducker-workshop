import type { Locator, Page } from '@playwright/test'

export class SitemapPage {
  readonly page: Page
  readonly links: Locator
  readonly accountRows: Locator

  constructor(page: Page) {
    this.page = page
    this.links = page.getByRole('main').getByRole('link')
    this.accountRows = page.getByRole('table', { name: 'Demo accounts' }).getByRole('row')
  }

  async goto() {
    await this.page.goto('/sitemap')
  }

  // Same-site paths only (the page may link elsewhere too), in page order
  async internalPaths() {
    return this.links.evaluateAll((links) =>
      links.map((a) => a.getAttribute('href')!).filter((href) => href.startsWith('/')),
    )
  }

  // Active accounts without 2FA: they log in with the password alone
  passwordOnlyAccounts() {
    return this.accountRows
      .filter({ hasText: 'active' })
      .filter({ hasNotText: 'inactive' })
      .filter({ hasNotText: '2FA' })
  }

  // Email and password, as listed in the account's row
  async credentials(row: Locator) {
    const [email, password] = await row.getByRole('code').allTextContents()
    return { email: email!, password: password! }
  }
}
