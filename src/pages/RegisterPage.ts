import type { Locator, Page } from '@playwright/test'

export interface Registration {
  email: string
  name: string
  password: string
}

export class RegisterPage {
  readonly page: Page
  readonly email: Locator
  readonly name: Locator
  readonly password: Locator
  readonly submit: Locator
  readonly errors: Locator

  constructor(page: Page) {
    this.page = page
    this.email = page.getByLabel('Email')
    this.name = page.getByLabel('Full name')
    this.password = page.getByLabel('Password')
    this.submit = page.getByRole('button', { name: 'Create account' })
    this.errors = page.getByRole('alert')
  }

  // The message printed inside the field's own group (label, input, message), not the summary at the top
  fieldMessage(field: Locator) {
    return this.page.locator('.field').filter({ has: field }).getByRole('paragraph')
  }

  async goto() {
    await this.page.goto('/register')
  }

  async register({ email, name, password }: Registration) {
    await this.email.fill(email)
    await this.name.fill(name)
    await this.password.fill(password)
    await this.submit.click()
  }
}
