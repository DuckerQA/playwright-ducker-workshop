import type { Locator, Page } from '@playwright/test'

export class AdminUsersPage {
  readonly page: Page
  readonly heading: Locator
  readonly filterInput: Locator
  readonly filterButton: Locator
  readonly status: Locator
  readonly rows: Locator
  readonly deleteButtons: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1 })
    this.filterInput = page.getByRole('searchbox', { name: 'Filter users' })
    this.filterButton = page.getByRole('search').getByRole('button', { name: 'Filter' })
    this.status = page.getByRole('status')
    this.rows = page.locator('tbody').getByRole('row')
    this.deleteButtons = page.getByRole('button', { name: 'Delete' })
  }

  async goto() {
    await this.page.goto('/admin/users')
  }

  async filter(text: string) {
    await this.filterInput.fill(text)
    await this.filterButton.click()
  }

  // Scope to the row first, then act inside it: no nth(), no loops over rows
  row(email: string) {
    // The exact email cell, not hasText: that is a case-insensitive substring, so "user@ducker.shop" would also
    // match "power-user@ducker.shop" (or a second account with the same address in another case)
    return this.rows.filter({ has: this.page.getByRole('cell', { name: email, exact: true }) })
  }

  // Rows by what the status badge says, matched whole: "Active" must not match "Inactive"
  rowsWithStatus(status: 'Active' | 'Inactive') {
    return this.rows.filter({
      has: this.page.getByTestId('status-badge').filter({ hasText: new RegExp(`^${status}$`) }),
    })
  }

  async view(rows: Locator) {
    await rows.getByRole('link', { name: 'View' }).click()
  }

  roleCell(email: string) {
    return this.row(email).getByTestId('role-cell')
  }

  async deleteUser(email: string) {
    await this.row(email).getByRole('button', { name: 'Delete' }).click()
  }

  async changeRole(email: string, role: 'user' | 'editor' | 'admin') {
    const row = this.row(email)
    await row.getByRole('combobox', { name: `Role for ${email}` }).selectOption(role)
    await row.getByRole('button', { name: 'Save role' }).click()
  }
}
