import { test, expect, verifySession } from '@fixtures'

// verifySession (src/fixtures/auth.ts) checks a saved session with GET /api/auth/me before a run relies on it,
// and logs in again only if the session is dead. It trusts /api/auth/me: if that endpoint says 200 for an
// expired session, the dead session is kept and every test that uses the file lands on the login page.
test.describe('Verify session', () => {
  test('a saved session that expired is replaced by a fresh login', async ({ browser, createUser }, testInfo) => {
    const user = await createUser()
    const authPath = testInfo.outputPath('user.json')

    // A session saved by an earlier run...
    const oldContext = await browser.newContext()
    await expect(
      await oldContext.request.post('/api/auth/login', { data: { email: user.email, password: user.password } }),
    ).toBeOK()
    await oldContext.storageState({ path: authPath })
    // ...that has expired since (test hook: expire it on the server instead of waiting an hour)
    await expect(await oldContext.request.post('/api/test/expire-session')).toBeOK()
    await oldContext.close()

    await verifySession(browser, authPath, user)

    const context = await browser.newContext({ storageState: authPath })
    const page = await context.newPage()
    await page.goto('/account')
    await expect(page).toHaveURL('/account')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${user.name}`)
    await context.close()
  })
})
