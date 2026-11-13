import type { Request } from 'express'
import { bugs } from './bugs.ts'

export type Lang = 'en' | 'de'

const en = {
  products: 'Products',
  cart: 'Cart',
  account: 'Account',
  logIn: 'Log in',
  logOut: 'Log out',
  heroTitle: 'Rubber ducks for testers',
  addToCart: 'Add to cart',
  added: (name: string) => `${name} added to cart`,
  skipLink: 'Skip to content',
}

export type Strings = typeof en

const de: Strings = {
  products: 'Produkte',
  cart: 'Warenkorb',
  account: 'Konto',
  logIn: 'Anmelden',
  logOut: 'Abmelden',
  heroTitle: 'Quietscheenten für Tester',
  addToCart: bugs.has('de-untranslated') ? 'Add to cart' : 'In den Warenkorb',
  added: (name: string) => `${name} wurde in den Warenkorb gelegt`,
  skipLink: 'Zum Inhalt springen',
}

// ?lang= wins, then the browser's Accept-Language (Playwright sets it from the `locale` option)
export function langFor(req: Request): Lang {
  const query = req.query.lang
  if (query === 'en' || query === 'de') return query
  return req.acceptsLanguages('en', 'de') === 'de' ? 'de' : 'en'
}

export const strings: Record<Lang, Strings> = { en, de }
