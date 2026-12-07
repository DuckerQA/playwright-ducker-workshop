import { test, expect } from '@fixtures'
import { z } from 'zod'

// storageState({ indexedDB: true }) returns the databases, but Playwright 1.65's return type doesn't declare them
const IndexedDbState = z.object({
  origins: z.array(
    z.object({
      origin: z.string(),
      indexedDB: z
        .array(
          z.object({
            name: z.string(),
            stores: z.array(z.object({ name: z.string(), records: z.array(z.object({ value: z.unknown() })) })),
          }),
        )
        .optional(),
    }),
  ),
})

// Chromium: Clear-Site-Data and the IndexedDB snapshot in storageState are the subject here
test.describe('Wishlist (IndexedDB)', () => {
  test('a saved duck is stored in IndexedDB and listed on the wishlist page', async ({
    context,
    productPage,
    wishlistPage,
  }) => {
    await productPage.goto('flaky')
    await productPage.wishlistToggle.click()
    await expect(productPage.wishlistToggle).toHaveAttribute('aria-pressed', 'true')

    // The data really sits in the browser's IndexedDB, not only in the button's state
    const state = IndexedDbState.parse(await context.storageState({ indexedDB: true }))
    const store = state.origins
      .flatMap((o) => o.indexedDB ?? [])
      .find((db) => db.name === 'ducker')
      ?.stores.find((s) => s.name === 'wishlist')
    expect(store?.records.map((r) => r.value)).toContainEqual(
      expect.objectContaining({ id: 'flaky', name: 'Flaky Duck' }),
    )

    await wishlistPage.goto()
    await expect(wishlistPage.status).toHaveText('1 saved duck')
    await expect(wishlistPage.items).toContainText('Flaky Duck')
  })

  test('logging out clears the wishlist for the next person', async ({
    customer: _customer,
    productPage,
    wishlistPage,
  }) => {
    await productPage.goto('hotfix')
    await productPage.wishlistToggle.click()
    await expect(productPage.wishlistToggle).toHaveAttribute('aria-pressed', 'true')

    await productPage.header.logoutButton.click()
    await wishlistPage.goto()

    await expect(wishlistPage.status).toHaveText('Your wishlist is empty')
  })
})
