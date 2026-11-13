import { test, expect } from '@fixtures'

test.describe('Form errors are not colour-only (1.4.1, 3.3.1)', { tag: '@a11y' }, () => {
  test('each invalid field says what is wrong, in text, linked to the field', async ({ registerPage }) => {
    await registerPage.goto()
    await registerPage.register({ email: 'not-an-email', name: '', password: 'short' })

    await expect(registerPage.errors).toBeVisible()
    for (const [field, message] of [
      [registerPage.email, 'Must be a valid email address'],
      [registerPage.name, 'Is required'],
      [registerPage.password, 'Must have at least 8 characters'],
    ] as const) {
      await expect(field).toHaveAttribute('aria-invalid', 'true')
      // aria-describedby -> the screen reader reads the message with the field
      await expect(field).toHaveAccessibleDescription(message)
    }
  })
})
