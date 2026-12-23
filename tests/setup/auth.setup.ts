import { test as setup, expect, authFile, env } from '@fixtures'
import { LoginPage } from '@pages/LoginPage'
import { totpCode } from '@utils/totp'

// One saved session per role. Regenerated on every run, so a session can't go stale between runs.

// Credentials are typed here. The project's trace: 'off' loses to `--trace on` on the command line; a use() in
// the file doesn't, so this keeps setup untraced either way.
setup.use({ trace: 'off', screenshot: 'off', video: 'off' })

for (const role of ['user', 'editor'] as const) {
  setup(`authenticate ${role} via API`, async ({ page }) => {
    const { email, password } = env.credentials[role]
    // page.request shares cookies with the page, so storageState captures the session cookie
    const response = await page.request.post('/api/auth/login', { data: { email, password } })
    await expect(response).toBeOK()

    // A 200 from the login is not a session: ask a protected endpoint who we are before 100 tests depend on it
    const me = await page.request.get('/api/auth/me')
    await expect(me).toBeOK()
    expect(await me.json()).toMatchObject({ email, role })
    await page.context().storageState({ path: authFile(role) })
  })
}

setup('authenticate admin via UI with 2FA', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  await loginPage.login(env.credentials.admin.email, env.credentials.admin.password)
  await loginPage.enterCode(totpCode(env.adminTotpSecret))

  await expect(page).toHaveURL('/account')
  await expect(page.getByTestId('profile')).toContainText(env.credentials.admin.email)
  await page.context().storageState({ path: authFile('admin') })
})
