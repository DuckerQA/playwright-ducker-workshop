import { test, expect, authFile } from '@fixtures'
import { AdminUsersPage } from '@pages/AdminUsersPage'

test.describe('Roles in the UI', () => {
  test('an editor sees the users list but cannot delete anyone', async ({ editorPage }) => {
    const users = new AdminUsersPage(editorPage)
    await users.goto()

    await expect(users.rows).not.toHaveCount(0)
    await expect(users.deleteButtons).toHaveCount(0)
  })

  test('an admin sees a delete button in every row', async ({ adminPage }) => {
    const users = new AdminUsersPage(adminPage)
    await users.goto()

    // count() doesn't wait: first make sure the table has rows, then that none lacks a Delete button
    await expect(users.rows).not.toHaveCount(0)
    await expect(users.rows.filter({ hasNot: adminPage.getByRole('button', { name: 'Delete' }) })).toHaveCount(0)
  })

  test.describe('as a regular user', () => {
    test.use({ storageState: authFile('user') })

    test('the users page is forbidden', async ({ page }) => {
      const response = await page.goto('/admin/users')

      expect(response?.status()).toBe(403)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Access denied')
      await expect(page.getByRole('banner').getByRole('link', { name: 'Users' })).toBeHidden()
    })
  })
})
