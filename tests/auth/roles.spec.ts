import { test, expect, authFile } from '@fixtures'
import { ApiError } from '@api/schemas'
import { AdminUsersPage } from '@pages/AdminUsersPage'

test.describe('Roles in the UI', () => {
  test('an editor sees the users list without Delete buttons', async ({ editorPage }) => {
    const users = new AdminUsersPage(editorPage)
    await users.goto()

    await expect(users.rows).not.toHaveCount(0)
    await expect(users.deleteButtons).toHaveCount(0)
  })

  // A hidden button stops nobody: the server has to refuse the request the button would have sent
  test('an editor cannot delete a user through the form route', async ({ editorPage, createUser, newApiContext }) => {
    const target = await createUser()

    const response = await editorPage.request.post(`/admin/users/${target.id}/delete`, { maxRedirects: 0 })

    expect(response.status()).toBe(403)
    const admin = await newApiContext('admin')
    await expect(await admin.get(`/api/users/${target.id}`)).toBeOK()
  })

  test('an editor cannot delete a user through the API', async ({ newApiContext, createUser }) => {
    const target = await createUser()
    const editor = await newApiContext('editor')

    const response = await editor.delete(`/api/users/${target.id}`)

    expect(response.status()).toBe(403)
    const body: unknown = await response.json()
    expect(body).toMatchSchema(ApiError)
    // ...and the account really still exists
    const admin = await newApiContext('admin')
    await expect(await admin.get(`/api/users/${target.id}`)).toBeOK()
  })

  test('an admin sees a delete button in every row', async ({ adminPage }) => {
    const users = new AdminUsersPage(adminPage)
    await users.goto()

    // count() doesn't wait: first make sure the table has rows, then that none lacks a Delete button
    await expect(users.rows).not.toHaveCount(0)
    await expect(users.rows.filter({ hasNot: users.deleteButtons })).toHaveCount(0)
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
