import type { ClientPhraseBook, PhraseBook } from '../i18n.ts'
import { accountPhrases, clientAccountPhrases } from './account.ts'
import { adminPhrases, clientAdminPhrases } from './admin.ts'
import { catalogPhrases, clientCatalogPhrases } from './catalog.ts'
import { clientDealsPhrases, dealsPhrases } from './deals.ts'
import { layoutPhrases } from './layout.ts'

// One book per area of the shop, so each page's strings live next to each other
export const phrases = {
  ...layoutPhrases,
  ...catalogPhrases,
  ...accountPhrases,
  ...dealsPhrases,
  ...adminPhrases,
} satisfies PhraseBook

export const clientPhrases = {
  ...clientCatalogPhrases,
  ...clientAccountPhrases,
  ...clientDealsPhrases,
  ...clientAdminPhrases,
} satisfies ClientPhraseBook
