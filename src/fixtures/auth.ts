import path from 'node:path'
import { test as base, type Page } from '@playwright/test'
import type { Role } from '@env'

// Gitignored. Written by tests/setup/auth.setup.ts
export const authFile = (role: Role) => path.join(import.meta.dirname, '../../playwright/.auth', `${role}.json`)

interface AuthFixtures {
  // Extra pages in their own logged-in contexts, for tests that need two roles at once
  adminPage: Page
  editorPage: Page
}

export const test = base.extend<AuthFixtures>({
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: authFile('admin') })
    await use(await context.newPage())
    await context.close()
  },
  editorPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: authFile('editor') })
    await use(await context.newPage())
    await context.close()
  },
})
