// The test's own copy of the UI strings. It is the oracle: if the app's translation
// changes or goes missing, tests fail instead of silently following the app.
const en = {
  products: 'Products',
  cart: 'Cart',
  heroTitle: 'Rubber ducks for testers',
  addToCart: 'Add to cart',
  added: (name: string) => `${name} added to cart`,
  skipLink: 'Skip to content',
}

export type Strings = typeof en

const de: Strings = {
  products: 'Produkte',
  cart: 'Warenkorb',
  heroTitle: 'Quietscheenten für Tester',
  addToCart: 'In den Warenkorb',
  added: (name: string) => `${name} wurde in den Warenkorb gelegt`,
  skipLink: 'Zum Inhalt springen',
}

const es: Strings = {
  products: 'Productos',
  cart: 'Carrito',
  heroTitle: 'Patos de goma para testers',
  addToCart: 'Añadir al carrito',
  added: (name: string) => `${name} añadido al carrito`,
  skipLink: 'Saltar al contenido',
}

const pl: Strings = {
  products: 'Produkty',
  cart: 'Koszyk',
  heroTitle: 'Gumowe kaczki dla testerów',
  addToCart: 'Dodaj do koszyka',
  added: (name: string) => `Dodano do koszyka: ${name}`,
  skipLink: 'Przejdź do treści',
}

const byLanguage: Record<string, Strings> = { en, de, es, pl }

// Playwright's `locale` option ('de-DE') -> strings, English for anything the shop doesn't speak
export const stringsFor = (locale = 'en-US'): Strings => byLanguage[locale.slice(0, 2).toLowerCase()] ?? en
