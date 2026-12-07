import type { Locator, Page } from '@playwright/test'
import { DealCard } from '@components/DealCard'

export class DealsPage {
  readonly page: Page
  readonly search: Locator
  readonly refreshButton: Locator
  readonly retryButton: Locator
  readonly status: Locator
  readonly errorAlert: Locator
  readonly offlineBanner: Locator
  readonly list: Locator
  readonly cards: Locator
  readonly duckOfTheDay: Locator
  readonly chatButton: Locator
  readonly promo: Locator
  readonly saleTimer: Locator
  readonly jsFallback: Locator
  readonly allProductsLink: Locator

  constructor(page: Page) {
    this.page = page
    this.search = page.getByRole('searchbox', { name: 'Search deals' })
    this.refreshButton = page.getByRole('button', { name: 'Refresh deals' })
    this.retryButton = page.getByRole('button', { name: 'Try again' })
    this.status = page.getByRole('main').getByRole('status')
    this.errorAlert = page.getByRole('alert').filter({ hasText: 'Something went wrong' })
    this.offlineBanner = page.getByTestId('offline-banner')
    this.list = page.getByRole('region', { name: 'Deals' })
    this.cards = this.list.getByRole('article')
    this.duckOfTheDay = page.getByRole('complementary', { name: 'Duck of the day' })
    this.chatButton = page.getByRole('button', { name: 'Chat with us' })
    this.promo = page.getByRole('complementary', { name: 'Promotion' })
    this.saleTimer = page.getByRole('timer')
    // What the page says when JavaScript is off
    this.jsFallback = page.getByText('The deals page needs JavaScript.')
    this.allProductsLink = page.getByRole('link', { name: 'all products' })
  }

  // The slow third-party chat script holds back the `load` event by ~1.5 s. Our page doesn't need it:
  // wait for the DOM only and let web-first assertions wait for the data.
  async goto() {
    await this.page.goto('/deals', { waitUntil: 'domcontentloaded' })
  }

  deal(name: string) {
    return new DealCard(this.page.getByRole('article', { name }))
  }
}
