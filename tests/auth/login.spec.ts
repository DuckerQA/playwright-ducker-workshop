import { test, expect, env } from '@fixtures'

test.describe('Login', () => {
  test('a user logs in and sees their account', { tag: '@smoke' }, async ({ page, loginPage, accountPage }) => {
    const { email, password } = env.credentials.user

    await loginPage.goto()
    await loginPage.login(email, password)

    await expect(page).toHaveURL('/account')
    await expect(accountPage.details).toContainText(email)
    await expect(accountPage.header.logoutButton).toBeVisible()
  })

  test('a wrong password shows an error and keeps the user logged out', async ({ page, loginPage, accountPage }) => {
    await loginPage.goto()
    await loginPage.login(env.credentials.user.email, 'not-the-password')

    await expect(loginPage.error).toHaveText('Invalid email or password')
    await expect(loginPage.password).toHaveAttribute('aria-invalid', 'true')

    // The business outcome: no session was created
    await accountPage.goto()
    await expect(page).toHaveURL(/\/login\?next=%2Faccount$/)
  })
})
