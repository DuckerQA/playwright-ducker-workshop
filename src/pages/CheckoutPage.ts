import type { Locator, Page } from '@playwright/test'

export interface ShippingDetails {
  name: string
  address: string
  method: 'Standard' | 'Express'
  deliveryDate: string
  discountCode?: string
}

export class CheckoutPage {
  readonly page: Page
  readonly name: Locator
  readonly address: Locator
  readonly deliveryDate: Locator
  readonly discountCode: Locator
  readonly cardNumber: Locator
  readonly placeOrderButton: Locator
  readonly error: Locator
  readonly deliveryEstimate: Locator

  constructor(page: Page) {
    this.page = page
    this.name = page.getByLabel('Full name')
    this.address = page.getByLabel('Address')
    this.deliveryDate = page.getByLabel('Delivery date')
    this.discountCode = page.getByLabel('Discount code')
    this.cardNumber = page.getByLabel('Card number')
    this.placeOrderButton = page.getByRole('button', { name: 'Place order' })
    this.error = page.getByRole('alert')
    this.deliveryEstimate = page.getByTestId('delivery-estimate')
  }

  async goto() {
    await this.page.goto('/checkout')
  }

  shippingMethod(method: ShippingDetails['method']) {
    return this.page
      .getByRole('group', { name: 'Shipping method' })
      .getByRole('radio', { name: new RegExp(`^${method}`) })
  }

  async selectShipping(method: 'standard' | 'express') {
    await this.shippingMethod(method === 'express' ? 'Express' : 'Standard').check()
  }

  async fillShipping(details: ShippingDetails) {
    await this.name.fill(details.name)
    await this.address.fill(details.address)
    await this.shippingMethod(details.method).check()
    await this.deliveryDate.fill(details.deliveryDate)
    if (details.discountCode) await this.discountCode.fill(details.discountCode)
  }

  async pay(cardNumber: string) {
    await this.cardNumber.fill(cardNumber)
    await this.placeOrderButton.click()
  }
}
