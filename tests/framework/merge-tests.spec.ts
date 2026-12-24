import { mergeTests, test as base, expect } from '@playwright/test'
import { env } from '@env'

// @demo: proof for the stop-writing-helpers article. mergeTests() doesn't complain about two fixtures
// with the same name: the last test in the list wins. It checks Playwright, not the shop.
const asAdmin = base.extend<{ account: string }>({ account: env.credentials.admin.email })
const asEditor = base.extend<{ account: string }>({ account: env.credentials.editor.email })

const test = mergeTests(asAdmin, asEditor)

test('two files with the same fixture name: no error, the last one wins', { tag: '@demo' }, ({ account }) => {
  expect(account).toBe(env.credentials.editor.email)
})
