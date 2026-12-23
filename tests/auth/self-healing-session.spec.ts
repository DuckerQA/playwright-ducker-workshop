import { test as base, expect, type ResilientAccount } from '@fixtures'

// resilientPage (src/fixtures/auth.ts) logs in again when the session dies mid-run, then resumes the test.
// @demo: it is a workaround for long suites, and by design it hides a broken expiry flow too. The real flow
// (redirect, notice, back to the page) is checked without it in tests/auth/session-expiry.spec.ts.
const test = base.extend<{ resilientAccount: ResilientAccount }>({
  // Its own account: expiring the shared seeded user's session would log out every other test using it
  resilientAccount: async ({ browser, createUser }, use, testInfo) => {
    const user = await createUser()
    const context = await browser.newContext()
    await expect(
      await context.request.post('/api/auth/login', { data: { email: user.email, password: user.password } }),
    ).toBeOK()
    const freshState = testInfo.outputPath('user.json')
    await context.storageState({ path: freshState })
    await context.close()
    await use({ email: user.email, password: user.password, freshState })
  },
})

// The handler types the password inside the test: a trace (CI records one on the first retry) would keep it in
// fill() parameters, DOM snapshots and the login POST. No trace, screenshot or video for this file. The HTML
// report still lists the step `Fill "<password>"`: it belongs to a throwaway user, deleted after the test.
test.use({ trace: 'off', screenshot: 'off', video: 'off' })

test(
  'a session that expires mid-test is renewed and the test carries on',
  { tag: '@demo' },
  async ({ resilientPage }) => {
    const heading = resilientPage.getByRole('heading', { level: 1 })
    await resilientPage.goto('/account')
    await expect(heading).toHaveText(/^Hello, /)

    // Test hook: expire the session on the server, as an hour-long nightly run would
    await expect(await resilientPage.request.post('/api/test/expire-session')).toBeOK()
    await resilientPage.goto('/account')

    // The server sent the page to the login form. The auto-waiting assertion triggers the handler, which logs in
    // and goes back to /account: no login step in the test.
    await expect(heading).toHaveText(/^Hello, /)
    await expect(resilientPage).toHaveURL('/account')
    // The page holds a live session again
    await expect(await resilientPage.request.get('/api/auth/me')).toBeOK()
  },
)
