import { test, expect } from '@fixtures'

test.describe('Profile', () => {
  test('the profile form shows the customer their own details', async ({ customer, profilePage }) => {
    await profilePage.goto()

    // Soft assertions: one run reports every wrong field, not only the first
    // Domain matchers (src/matchers): they retry like toHaveValue and fail with "Expected an email format, but received ..."
    await expect.soft(profilePage.email).toHaveEmailFormat()
    await expect.soft(profilePage.roleBadge).toHaveUserRole('user')
    // An email format is not enough: it has to be this customer's
    await expect.soft(profilePage.email).toHaveValue(customer.user.email)
    await expect.soft(profilePage.displayName).toHaveValue(customer.user.name)
  })
})
