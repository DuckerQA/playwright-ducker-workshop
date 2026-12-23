import fs from 'node:fs'
import path from 'node:path'
import { test as base, expect, type Browser, type Page } from '@playwright/test'
import { env, type Role } from '@env'
import { LoginPage } from '@pages/LoginPage'

// Gitignored. Written by tests/setup/auth.setup.ts. AUTH_DIR gives parallel runs (fault injection) their own
// sessions: each run has its own shop, and a session from another run's shop is unknown to it.
const authDir = process.env.AUTH_DIR ?? path.join(import.meta.dirname, '../../playwright/.auth')
export const authFile = (role: Role) => path.join(authDir, `${role}.json`)

// Re-checks a saved session before a run relies on it, and logs in again only if it is dead or missing.
// The setup project doesn't need this (it logs in fresh on every run); it's for sessions kept between runs.
export async function verifySession(browser: Browser, file: string, account: { email: string; password: string }) {
  // A new context has no storageState of its own: load the saved file explicitly
  const context = await browser.newContext({ storageState: fs.existsSync(file) ? file : undefined })
  try {
    const response = await context.request.get('/api/auth/me')
    // Only 401 means "not logged in" in this API. A 429 or 503 is a different problem: fail, don't log in again.
    if (response.status() === 401) {
      const page = await context.newPage()
      const loginPage = new LoginPage(page)
      await loginPage.goto()
      await loginPage.login(account.email, account.password)
      // Verify before saving, by asking who we are: storageState happily saves a logged-out browser
      const me = await context.request.get('/api/auth/me')
      await expect(me).toBeOK()
      expect(await me.json()).toMatchObject({ email: account.email })
      await context.storageState({ path: file })
    } else {
      await expect(response, 'GET /api/auth/me').toBeOK()
      // Alive is not enough: a file left from another account would be kept and every test would run as them
      expect(await response.json()).toMatchObject({ email: account.email })
    }
  } finally {
    await context.close()
  }
}

export interface ResilientAccount {
  email: string
  password: string
  // Written by the setup project at the start of this run
  freshState: string
}

interface AuthFixtures {
  // Extra pages in their own logged-in contexts, for tests that need two roles at once
  adminPage: Page
  editorPage: Page
  // Whose session resilientPage uses: the seeded user by default; a spec that expires sessions overrides it
  resilientAccount: ResilientAccount
  // A logged-in page that logs in again when its session expires mid-run (long suites). It hides a broken
  // session-expiry flow too, so tests/auth/session-expiry.spec.ts checks expiry with a plain page. It types the
  // password inside the test, where traces and the HTML report record it: only for specs with trace off.
  resilientPage: Page
}

export const test = base.extend<AuthFixtures>({
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: authFile('admin') })
    // finally: the context closes even if newPage() itself throws
    try {
      await use(await context.newPage())
    } finally {
      await context.close()
    }
  },
  editorPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: authFile('editor') })
    // finally: the context closes even if newPage() itself throws
    try {
      await use(await context.newPage())
    } finally {
      await context.close()
    }
  },

  resilientAccount: async ({}, use) => {
    await use({ ...env.credentials.user, freshState: authFile('user') })
  },

  resilientPage: async ({ browser, resilientAccount }, use, testInfo) => {
    const { email, password, freshState } = resilientAccount
    // Per-worker file: parallel workers must not overwrite each other's session
    const workerState = freshState.replace(/\.json$/, `-${testInfo.parallelIndex}.json`)
    // A worker file older than setup's login is a leftover from a previous run: ignore it
    const workerStateIsNewer =
      fs.existsSync(workerState) && fs.statSync(workerState).mtimeMs > fs.statSync(freshState).mtimeMs
    const context = await browser.newContext({ storageState: workerStateIsNewer ? workerState : freshState })
    const page = await context.newPage()
    const loginPage = new LoginPage(page)

    // Remember the last page the test was on: the redirect itself lands on /login
    let lastUrl = '/account'
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame() && new URL(frame.url()).pathname !== '/login') lastUrl = frame.url()
    })

    // Before every action and auto-waiting assertion: if the login form is showing, the session died. Log in again.
    await page.addLocatorHandler(page.getByRole('heading', { name: 'Log in', exact: true }), async () => {
      await loginPage.login(email, password)
      await page.waitForURL((url) => url.pathname !== '/login')
      // Back to where the test was, so the interrupted action resumes on the right page
      await page.goto(lastUrl)
      // Later tests in this worker start from the renewed session
      await context.storageState({ path: workerState })
    })

    await use(page)
    await context.close()
  },
})
