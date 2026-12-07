import type { Locator, Page } from '@playwright/test'
import { SiteHeader } from '@components/SiteHeader'
import { stringsFor, type Strings } from '../locales'

export class ProductPage {
  readonly page: Page
  readonly header: SiteHeader
  readonly heading: Locator
  readonly breadcrumbs: Locator
  readonly description: Locator
  readonly price: Locator
  readonly stock: Locator
  readonly quantity: Locator
  readonly addToCartButton: Locator
  readonly status: Locator
  readonly wishlistToggle: Locator
  readonly reviews: Locator
  readonly reviewItems: Locator
  readonly reviewText: Locator
  readonly postReviewButton: Locator
  readonly reviewErrors: Locator
  readonly loginToReview: Locator

  constructor(page: Page, strings: Strings = stringsFor()) {
    this.page = page
    this.header = new SiteHeader(page.getByRole('banner'), strings)
    this.heading = page.getByRole('heading', { level: 1 })
    this.breadcrumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
    const product = page.getByRole('article')
    this.description = product.locator('.lede')
    this.price = product.locator('.price')
    this.stock = product.getByTestId('stock')
    this.quantity = product.getByLabel('Quantity')
    this.addToCartButton = product.getByRole('button', { name: strings.addToCart })
    this.status = page.getByRole('status')
    this.wishlistToggle = product.getByRole('button', { name: /wishlist/ })
    this.reviews = page.getByRole('region', { name: 'Reviews' })
    this.reviewItems = this.reviews.getByRole('listitem')
    this.reviewText = this.reviews.getByRole('textbox', { name: 'Your review' })
    this.postReviewButton = this.reviews.getByRole('button', { name: 'Post review' })
    this.reviewErrors = this.reviews.getByRole('alert')
    this.loginToReview = this.reviews.getByRole('link', { name: 'Log in' })
  }

  async goto(productId: string) {
    await this.page.goto(`/products/${productId}`)
  }

  async addToCart(quantity: number) {
    await this.quantity.fill(String(quantity))
    await this.addToCartButton.click()
  }

  async writeReview(stars: number | undefined, text: string) {
    if (stars) await this.reviews.getByRole('radio', { name: `${stars} star${stars === 1 ? '' : 's'}` }).check()
    await this.reviewText.fill(text)
    await this.postReviewButton.click()
  }

  review(text: string) {
    return this.reviewItems.filter({ hasText: text })
  }
}
