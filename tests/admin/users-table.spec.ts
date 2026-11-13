import { test, expect, authFile } from '@fixtures'

test.use({ storageState: authFile('admin') })

test.describe('Admin users table', () => {
  test('the filter ignores case', async ({ adminUsersPage }) => {
    await adminUsersPage.goto()
    await adminUsersPage.filter('JANE')

    await expect(adminUsersPage.rows).toHaveCount(1)
    await expect(adminUsersPage.row('jane@test.com')).toBeVisible()
  })

  test('filtering by what is inside a row: the View link of the only active test.com user', async ({
    page,
    adminUsersPage,
  }) => {
    await adminUsersPage.goto()
    await adminUsersPage.filter('test.com')

    // Row filtered by a nested element, then the action inside that row. No loops, no nth().
    await adminUsersPage.rows
      .filter({ has: page.getByTestId('status-badge').filter({ hasText: /^Active$/ }) })
      .getByRole('link', { name: 'View' })
      .click()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jane Doe')
  })

  test('deletes exactly the selected user', async ({ adminUsersPage, createUser }) => {
    const target = await createUser()
    const bystander = await createUser()

    await adminUsersPage.goto()
    await adminUsersPage.deleteUser(target.email)

    await expect(adminUsersPage.status).toHaveText('User deleted')
    await expect(adminUsersPage.row(target.email)).toHaveCount(0)
    await expect(adminUsersPage.row(bystander.email)).toHaveCount(1)
    // A seeded account is still there too
    await expect(adminUsersPage.row('user@ducker.shop')).toHaveCount(1)
  })

  test('promotes a user to editor', async ({ adminUsersPage, createUser }) => {
    const user = await createUser()

    await adminUsersPage.goto()
    await adminUsersPage.changeRole(user.email, 'editor')

    await expect(adminUsersPage.status).toHaveText(`Role updated for ${user.email}`)
    await expect(adminUsersPage.roleCell(user.email)).toHaveUserRole('editor')
  })

  test('strict mode refuses to guess which Delete button you meant', async ({ adminUsersPage }) => {
    await adminUsersPage.goto()

    // Six rows, six Delete buttons: an unscoped locator must fail instead of clicking the first one
    await expect(adminUsersPage.deleteButtons.click({ timeout: 1000 })).rejects.toThrow(/strict mode violation/)
  })
})
