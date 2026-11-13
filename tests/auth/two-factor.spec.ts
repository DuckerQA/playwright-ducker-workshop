import { test, expect, env } from '@fixtures'
import { totpCode } from '@utils/totp'

test.describe('Two-factor login', () => {
  test('an admin needs a valid code after the password', async ({ page, loginPage }) => {
    await loginPage.goto()
    await loginPage.login(env.credentials.admin.email, env.credentials.admin.password)

    // The password alone is not enough: no session yet
    await expect(loginPage.code).toBeVisible()
    await loginPage.enterCode('000000')
    await expect(loginPage.error).toHaveText('Invalid verification code')

    await loginPage.enterCode(totpCode(env.adminTotpSecret))
    await expect(page).toHaveURL('/account')
  })
})
