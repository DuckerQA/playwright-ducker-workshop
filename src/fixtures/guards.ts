import { test as base, expect } from '@playwright/test'

interface GuardOptions {
  // Set to true in a test that expects uncaught page errors on purpose
  allowPageErrors: boolean
}

// Every test that uses `page` fails if the page threw an uncaught exception,
// even when everything on screen looked right.
export const test = base.extend<GuardOptions>({
  allowPageErrors: [false, { option: true }],

  page: async ({ page, allowPageErrors }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(`${error.name}: ${error.message}`))
    await use(page)
    if (!allowPageErrors) expect(errors, `Uncaught errors in the page (${page.url()})`).toEqual([])
  },
})
