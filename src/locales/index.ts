// The test's own copy of the UI strings. It is the oracle: if the app's translation
// changes or goes missing, tests fail instead of silently following the app.
const en = {
  products: 'Products',
  cart: 'Cart',
  heroTitle: 'Rubber ducks for testers',
  addToCart: 'Add to cart',
  added: (name: string) => `${name} added to cart`,
}

export type Strings = typeof en

const de: Strings = {
  products: 'Produkte',
  cart: 'Warenkorb',
  heroTitle: 'Quietscheenten für Tester',
  addToCart: 'In den Warenkorb',
  added: (name: string) => `${name} wurde in den Warenkorb gelegt`,
}

// Playwright's `locale` option ('de-DE') -> strings
export const stringsFor = (locale = 'en-US'): Strings => (locale.toLowerCase().startsWith('de') ? de : en)
