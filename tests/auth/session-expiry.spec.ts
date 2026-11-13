import { test, expect } from '@fixtures'

test.describe('Session expiry', () => {
  test('an expired session sends the user to login and back to the page they wanted', async ({
    page,
    customer,
    loginPage,
  }) => {
    await page.goto('/account')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${customer.user.name}`)

    // Test hook (TEST_HOOKS=1): expire this session on the server instead of waiting an hour
    await expect(await page.request.post('/api/test/expire-session')).toBeOK()

    await page.goto('/account')
    await expect(page).toHaveURL(/\/login\?/)
    await expect(loginPage.notice).toHaveText('Your session has expired. Please log in again.')

    await loginPage.login(customer.user.email, customer.user.password)
    await expect(page).toHaveURL('/account')
  })

  test('the API answers 401 "Session expired", not a generic error', async ({ customer }) => {
    await expect(await customer.api.request.post('/api/test/expire-session')).toBeOK()

    const response = await customer.api.request.get('/api/auth/me')
    expect(response.status()).toBe(401)
    expect(await response.json()).toEqual({ error: 'Session expired' })
  })
})
