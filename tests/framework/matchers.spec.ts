import type { Locator } from '@playwright/test'
import { test, expect, authFile, env } from '@fixtures'

// @demo: proof for the stop-writing-helpers article's claims about the custom matchers in src/matchers.
// The app behavior they guard is tested in tests/account/profile.spec.ts and tests/admin/users-table.spec.ts.
test.describe('Custom matchers', { tag: '@demo' }, () => {
  test.use({ storageState: authFile('admin') })

  test('a failed toHaveUserRole says which role it found', async ({ adminUsersPage }) => {
    await adminUsersPage.goto()

    const wrongRole = expect(adminUsersPage.roleCell(env.credentials.editor.email)).toHaveUserRole('admin', {
      timeout: 1_000,
    })

    await expect(wrongRole).rejects.toThrow('Expected role "admin", but found "editor"')
  })

  test('toHaveEmailFormat retries until the field is filled, like toHaveValue', async ({ page }) => {
    // The field gets its value half a second after the page loads, the way a form filled by a fetch() would
    await page.setContent(`
      <label>Email <input id="email"></label>
      <script>setTimeout(() => { document.getElementById('email').value = 'user@ducker.shop' }, 500)</script>
    `)
    const email = page.getByLabel('Email')

    // Checked for only 100 ms, the way a matcher that reads the value once would see it: still empty
    await expect(email).not.toHaveEmailFormat({ timeout: 100 })
    // With the default timeout it retries until the value arrives
    await expect(email).toHaveEmailFormat()
  })

  // A .not failure is not always about the value: two matching elements (or a closed page) fail it too,
  // and the message has to say so instead of blaming the value
  for (const { name, check } of [
    {
      name: 'toHaveUserRole',
      check: (field: Locator) => expect(field).not.toHaveUserRole('admin', { timeout: 1_000 }),
    },
    { name: 'toHaveEmailFormat', check: (field: Locator) => expect(field).not.toHaveEmailFormat({ timeout: 1_000 }) },
  ]) {
    test(`a failed .not.${name} keeps the real cause`, async ({ page }) => {
      await page.setContent(`
        <label>Email <input data-role="user" value="user@ducker.shop"></label>
        <label>Backup email <input data-role="user" value="editor@ducker.shop"></label>
      `)

      await expect(check(page.getByRole('textbox'))).rejects.toThrow('strict mode violation')
    })
  }
})
