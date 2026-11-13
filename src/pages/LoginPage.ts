import type { Locator, Page } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly email: Locator
  readonly password: Locator
  readonly submit: Locator
  readonly error: Locator
  readonly notice: Locator
  readonly code: Locator
  readonly verify: Locator

  constructor(page: Page) {
    this.page = page
    this.email = page.getByLabel('Email')
    this.password = page.getByLabel('Password')
    this.submit = page.getByRole('main').getByRole('button', { name: 'Log in' })
    this.error = page.getByRole('alert')
    this.notice = page.getByRole('main').getByRole('status')
    this.code = page.getByLabel('Verification code')
    this.verify = page.getByRole('button', { name: 'Verify' })
  }

  async goto() {
    await this.page.goto('/login')
  }

  async login(email: string, password: string) {
    await this.email.fill(email)
    await this.password.fill(password)
    await this.submit.click()
  }

  async enterCode(code: string) {
    await this.code.fill(code)
    await this.verify.click()
  }
}
