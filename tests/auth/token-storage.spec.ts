import fs from 'node:fs/promises'
import { z } from 'zod'
import { test, expect, env } from '@fixtures'
import { LitePage } from '@pages/LitePage'

// Ducker Lite (/app) keeps its access token in localStorage, like many SPAs. The login response sets no cookie,
// so there is nothing for storageState to capture: the test builds the session file itself.
test.describe('Token in localStorage', () => {
  test('a session file built from an API token logs Ducker Lite in', async ({
    browser,
    request,
    createUser,
  }, testInfo) => {
    const user = await createUser()
    const response = await request.post('/api/auth/token', { data: { email: user.email, password: user.password } })
    // Never write a broken session: fail here, not in every test that uses the file
    await expect(response).toBeOK()
    // Parse, don't cast: a renamed or empty field fails here, not as a "Signed in as" timeout three steps later
    const { accessToken } = z.object({ accessToken: z.string().min(1) }).parse(await response.json())

    const storageState = {
      cookies: [],
      origins: [
        {
          // localStorage belongs to one origin (scheme + host + port): the app's, never the API's
          origin: new URL(env.baseURL).origin,
          localStorage: [{ name: 'access_token', value: accessToken }],
        },
      ],
    }
    const authPath = testInfo.outputPath('lite-user.json')
    await fs.writeFile(authPath, JSON.stringify(storageState))

    const context = await browser.newContext({ storageState: authPath })
    // Its own context (built from the file), so not the litePage fixture, which sits on the default page
    const litePage = new LitePage(await context.newPage())
    await litePage.goto()

    await expect(litePage.status).toHaveText(`Signed in as ${user.email}`)
    await context.close()
  })
})
