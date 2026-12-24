import type { Request } from 'express'
import { bugs } from './bugs.ts'
import { clientPhrases, phrases } from './phrases/index.ts'

export type Lang = 'en' | 'de' | 'es' | 'pl'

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

const es: Strings = {
  products: 'Productos',
  cart: 'Carrito',
  account: 'Cuenta',
  logIn: 'Iniciar sesión',
  logOut: 'Cerrar sesión',
  heroTitle: 'Patos de goma para testers',
  addToCart: 'Añadir al carrito',
  added: (name: string) =>
    bugs.has('es-status-untranslated') ? `${name} added to cart` : `${name} añadido al carrito`,
  skipLink: 'Saltar al contenido',
}

const pl: Strings = {
  products: 'Produkty',
  cart: 'Koszyk',
  account: 'Konto',
  logIn: 'Zaloguj się',
  logOut: 'Wyloguj się',
  // The seeded bug is the classic "ASCII-only" export: ó -> o
  heroTitle: bugs.has('pl-diacritics-stripped') ? 'Gumowe kaczki dla testerow' : 'Gumowe kaczki dla testerów',
  addToCart: 'Dodaj do koszyka',
  added: (name: string) => `Dodano do koszyka: ${name}`,
  skipLink: 'Przejdź do treści',
}

// ?lang= wins, then the language picked in the header switcher (lang cookie),
// then the browser's Accept-Language (Playwright sets it from the `locale` option)
export const strings: Record<Lang, Strings> = { en, de, es, pl }
const langs = Object.keys(strings) as Lang[]
export const isLang = (value: unknown): value is Lang => langs.includes(value as Lang)

// Each language names itself, so a reader who can't read the current one still finds theirs
export const languageNames: Record<Lang, string> = { en: 'English', de: 'Deutsch', es: 'Español', pl: 'Polski' }

export function langFor(req: Request, saved?: string): Lang {
  const query = req.query.lang
  if (isLang(query)) return query
  if (isLang(saved) && !bugs.has('lang-cookie-ignored')) return saved
  const accepted = req.acceptsLanguages(...langs)
  return isLang(accepted) ? accepted : 'en'
}

// Every other string on the page. The English text is the key: English pages show it as is, and a key with a
// typo fails the typecheck instead of rendering untranslated. {name} placeholders are filled from vars.
type Vars = Record<string, string | number>
export type Translation = string | ((vars: Vars) => string)
export type PhraseBook = Record<string, Record<Exclude<Lang, 'en'>, Translation>>
// Strings used by the scripts in public/: plain text only, they travel to the browser as JSON
export type ClientPhraseBook = Record<string, Record<Exclude<Lang, 'en'>, string>>
export type Phrase = keyof typeof phrases
export type Translate = (text: Phrase, vars?: Vars) => string

const fill = (text: string, vars: Vars) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match))

export const translator =
  (lang: Lang): Translate =>
  (text, vars = {}) => {
    const translation: Translation = lang === 'en' ? text : phrases[text][lang]
    return typeof translation === 'function' ? translation(vars) : fill(translation, vars)
  }

// For text that only exists at runtime (validation messages, stored data): English when there is no entry
export function translateText(lang: Lang, text: string, vars: Vars = {}) {
  const entry = lang === 'en' ? undefined : (phrases as PhraseBook)[text]?.[lang]
  return typeof entry === 'function' ? entry(vars) : fill(entry ?? text, vars)
}

// Polish (and others) need more than one/other: 1 kaczka, 2 kaczki, 5 kaczek
export const plural = (
  lang: Lang,
  n: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
) => fill(forms[new Intl.PluralRules(lang).select(n)] ?? forms.other, { n })

// What public/i18n.js gets: this language's client strings, nothing for English
export const clientStrings = (lang: Lang) =>
  lang === 'en'
    ? {}
    : Object.fromEntries(Object.entries(clientPhrases as ClientPhraseBook).map(([en, t]) => [en, t[lang]]))
