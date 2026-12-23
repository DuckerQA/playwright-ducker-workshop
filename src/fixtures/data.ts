import { mergeTests, type Page } from '@playwright/test'
import { ShopApi } from '@api/ShopApi'
import type { User } from '@api/schemas'
import { AccountPage } from '@pages/AccountPage'
import { buildUser, type NewUser } from '../factories/user'
import { test as apiTest } from './api'

export type CreatedUser = User & { password: string }

// Teardown: try every item, then fail with all errors, so one failed delete neither hides nor leaks the rest
async function cleanUpEach<T>(items: T[], cleanUp: (item: T) => Promise<unknown>) {
  const errors = (await Promise.allSettled(items.map(cleanUp)))
    .filter((r) => r.status === 'rejected')
    .map((r) => r.reason as unknown)
  // The reporter prints the message, not AggregateError.errors: put every cause in the message
  if (errors.length) {
    const causes = errors.map((e) => `- ${e instanceof Error ? e.message : String(e)}`).join('\n')
    throw new AggregateError(errors, `Cleanup failed for ${errors.length} of ${items.length} item(s):\n${causes}`)
  }
}

interface DataFixtures {
  // Creates users through the admin API and deletes them after the test, even when it fails
  createUser: (overrides?: Partial<NewUser>) => Promise<CreatedUser>
  // For accounts made through the UI (registration): call it with the email BEFORE the action.
  // The teardown finds the user by email and deletes it, even when the test fails.
  trackRegisteredUser: (email: string) => void
  // A brand-new customer, logged in on `page`. Nothing shared with other tests, so counts are exact.
  customer: { user: CreatedUser; api: ShopApi }
  // A brand-new customer with their own API context, for API-only tests
  newCustomerApi: (overrides?: Partial<NewUser>) => Promise<{ user: CreatedUser; api: ShopApi }>
  // A page in its own context, logged in as a brand-new Premium customer: no login steps in the test
  premiumPage: Page
  // The account page (with the exports panel) on premiumPage, already open
  premiumAccountPage: AccountPage
}

export const test = mergeTests(apiTest).extend<DataFixtures>({
  createUser: async ({ adminApi }, use) => {
    const created: string[] = []
    await use(async (overrides) => {
      const input = buildUser(overrides)
      const user = await adminApi.createUser(input)
      created.push(user.id)
      return { ...user, password: input.password }
    })
    await cleanUpEach(created, (id) => adminApi.deleteUser(id))
  },

  trackRegisteredUser: async ({ adminApi }, use) => {
    const emails: string[] = []
    await use((email) => {
      emails.push(email)
    })
    await cleanUpEach(emails, async (email) => {
      // Not found is fine: the registration may have failed before the account existed
      const user = await adminApi.findUserByEmail(email)
      if (user) await adminApi.deleteUser(user.id)
    })
  },

  customer: async ({ createUser, page }, use) => {
    const user = await createUser()
    // page.request shares the cookie jar with the page: after this the page is logged in
    const api = new ShopApi(page.request)
    await api.login(user.email, user.password)
    await use({ user, api })
  },

  // A fresh Premium account per test: one test that holds an export or changes the plan can't trip the next
  premiumPage: async ({ browser, createUser }, use) => {
    const user = await createUser({ plan: 'premium' })
    const context = await browser.newContext()
    // finally: the context closes even if the login or newPage() throws
    try {
      // context.request shares the cookie jar with the context's pages: after this, the page is logged in
      await new ShopApi(context.request).login(user.email, user.password)
      await use(await context.newPage())
    } finally {
      await context.close()
    }
  },

  premiumAccountPage: async ({ premiumPage }, use) => {
    const accountPage = new AccountPage(premiumPage)
    await accountPage.goto()
    await use(accountPage)
  },

  newCustomerApi: async ({ createUser, newApiContext }, use) => {
    await use(async (overrides) => {
      const user = await createUser(overrides)
      const api = new ShopApi(await newApiContext())
      await api.login(user.email, user.password)
      return { user, api }
    })
  },
})
