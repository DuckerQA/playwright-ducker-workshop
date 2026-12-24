import { test as base, type APIRequestContext } from '@playwright/test'
import { ShopApi } from '@api/ShopApi'
import { env, type Role } from '@env'
import { authFile } from './auth'

interface ApiFixtures {
  // Uses the isolated `request` fixture: it is NOT logged in and does not share cookies with `page`
  shopApi: ShopApi
  // A fresh API context per call: logged out, or as a role from its saved session. Disposed after the test.
  newApiContext: (role?: Role) => Promise<APIRequestContext>
}

interface WorkerApiFixtures {
  // Admin API, shared by all tests in a worker: logging in once is enough for setup and cleanup
  adminApi: ShopApi
}

export const test = base.extend<ApiFixtures, WorkerApiFixtures>({
  shopApi: async ({ request }, use) => use(new ShopApi(request)),

  newApiContext: async ({ playwright }, use) => {
    const contexts: APIRequestContext[] = []
    await use(async (role) => {
      // Explicit baseURL: the docs only promise config inheritance for browser contexts
      const context = await playwright.request.newContext({
        baseURL: env.baseURL,
        storageState: role ? authFile(role) : undefined,
      })
      contexts.push(context)
      return context
    })
    await Promise.all(contexts.map((c) => c.dispose()))
  },

  adminApi: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.baseURL, storageState: authFile('admin') })
      await use(new ShopApi(context))
      await context.dispose()
    },
    { scope: 'worker' },
  ],
})
