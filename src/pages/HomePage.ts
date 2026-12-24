import type { Locator, Page } from '@playwright/test'
import { ProductCard } from '@components/ProductCard'
import { QuickViewDialog } from '@components/QuickViewDialog'
import { SiteHeader } from '@components/SiteHeader'
import { stringsFor, type Strings } from '../locales'

export class HomePage {
  readonly page: Page
  readonly strings: Strings
  readonly header: SiteHeader
  readonly skipLink: Locator
  readonly heading: Locator
  readonly status: Locator
  readonly productCards: Locator
  readonly productPrices: Locator
  readonly promo: Locator
  readonly nav: Locator
  readonly quickView: QuickViewDialog

  constructor(page: Page, strings: Strings = stringsFor()) {
    this.page = page
    this.strings = strings
    this.header = new SiteHeader(page.getByRole('banner'), strings)
    // Off-screen until focused (styles.css); without CSS it is the first thing on the page
    this.skipLink = page.getByRole('link', { name: strings.skipLink })
    this.heading = page.getByRole('heading', { level: 1 })
    this.status = page.getByRole('status')
    this.productCards = page.getByRole('region', { name: strings.products }).getByRole('article')
    this.productPrices = this.productCards.locator('.price')
    // Filled in late by promo.js: tests wait for its text before measuring or comparing the page
    this.promo = page.locator('#promo-bar')
    this.nav = page.getByRole('navigation', { name: 'Main' })
    // Opened from a card but rendered outside it, next to the grid: its own root, not the card's
    this.quickView = new QuickViewDialog(page.getByRole('dialog'), strings)
  }

  async goto() {
    await this.page.goto('/')
  }

  product(name: string) {
    return new ProductCard(this.page.getByRole('article', { name }), this.strings)
  }
}
