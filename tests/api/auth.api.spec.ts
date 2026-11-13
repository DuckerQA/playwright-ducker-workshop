import { test, expect, env } from '@fixtures'
import { ApiError, User } from '@api/schemas'
import { totpCode } from '@utils/totp'

test.describe('Auth API', { tag: '@api' }, () => {
  test('login returns the user and an HttpOnly, SameSite session cookie', async ({ newApiContext }) => {
    const api = await newApiContext()
    const response = await api.post('/api/auth/login', { data: env.credentials.user })

    await expect(response).toBeOK()
    const body: unknown = await response.json()
    expect(body).toMatchSchema(User)
    expect(body).toMatchObject({ email: env.credentials.user.email, role: 'user' })

    const cookie = response
      .headersArray()
      .find((h) => h.name.toLowerCase() === 'set-cookie' && h.value.startsWith('session='))
    expect(cookie?.value).toMatch(/HttpOnly/i)
    expect(cookie?.value).toMatch(/SameSite=Lax/i)
  })

  test('a wrong password gets 401 and no session', async ({ newApiContext }) => {
    const api = await newApiContext()
    const response = await api.post('/api/auth/login', {
      data: { email: env.credentials.user.email, password: 'wrong-password' },
    })

    expect(response.status()).toBe(401)
    expect(response.headers()['set-cookie']).toBeUndefined()
    expect((await api.get('/api/auth/me')).status()).toBe(401)
  })

  test('an inactive account cannot log in', async ({ newApiContext, createUser }) => {
    // Own account with a generated password: no credentials in the test code, no shared seed data
    const user = await createUser({ status: 'inactive' })
    const api = await newApiContext()

    const response = await api.post('/api/auth/login', { data: { email: user.email, password: user.password } })

    expect(response.status()).toBe(401)
  })

  test('a 2FA account needs a valid TOTP code', async ({ newApiContext }) => {
    const api = await newApiContext()

    const withoutCode = await api.post('/api/auth/login', { data: env.credentials.admin })
    expect(withoutCode.status()).toBe(401)
    const body: unknown = await withoutCode.json()
    expect(body).toMatchSchema(ApiError)
    expect(body).toMatchObject({ code: 'totp_required' })
    expect((await api.get('/api/auth/me')).status()).toBe(401)

    const withCode = await api.post('/api/auth/login', {
      data: { ...env.credentials.admin, totp: totpCode(env.adminTotpSecret) },
    })
    await expect(withCode).toBeOK()
  })

  test('logout kills the session on the server, not only the cookie', async ({ newCustomerApi, playwright }) => {
    const { api } = await newCustomerApi()
    // Keep a copy of the cookie, as an attacker who stole it would
    const stolen = await api.request.storageState()

    expect((await api.request.post('/api/auth/logout')).status()).toBe(204)

    const replay = await playwright.request.newContext({ baseURL: env.baseURL, storageState: stolen })
    expect((await replay.get('/api/auth/me')).status()).toBe(401)
    await replay.dispose()
  })

  test('GET /api/auth/me without a session returns 401', async ({ request }) => {
    const response = await request.get('/api/auth/me')
    expect(response.status()).toBe(401)
    expect(await response.json()).toEqual({ error: 'Not logged in' })
  })
})
