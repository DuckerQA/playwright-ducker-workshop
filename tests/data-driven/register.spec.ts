import { faker } from '@faker-js/faker'
import { test, expect } from '@fixtures'

test.describe('Registration', () => {
  test('a new user can create an account (Faker, seeded and logged)', async ({
    page,
    registerPage,
    trackRegisteredUser,
  }, testInfo) => {
    // Seed per test and attach it: random data, but every failure can be replayed
    const seed = Date.now() + testInfo.workerIndex
    faker.seed(seed)
    const user = {
      email: faker.internet.email({ provider: 'ducker.test' }).toLowerCase(),
      name: faker.person.fullName(),
      password: faker.internet.password({ length: 16 }),
    }
    await testInfo.attach('faker-seed', { body: String(seed), contentType: 'text/plain' })
    await testInfo.attach('generated-user', {
      body: JSON.stringify({ ...user, password: '<redacted>' }, null, 2),
      contentType: 'application/json',
    })

    // Before the action: the account is deleted after the test even if an assertion fails
    trackRegisteredUser(user.email)
    await registerPage.goto()
    await registerPage.register(user)

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Welcome, ${user.name}`)
  })

  // Edge cases are hardcoded: random data must never be the only way to hit them
  const edgeCases = [
    { case: 'apostrophe and diacritics', name: "Zoë O'Brien-Łukasiewicz" },
    { case: 'HTML in the name is shown as text', name: '<b>Bold</b> Duck' },
  ]
  for (const { case: name, name: fullName } of edgeCases) {
    test(`name with ${name} is shown exactly`, async ({ page, registerPage, trackRegisteredUser }) => {
      const email = `edge-${crypto.randomUUID()}@ducker.test`
      trackRegisteredUser(email)
      await registerPage.goto()
      await registerPage.register({ email, name: fullName, password: 'long-enough-1' })

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Welcome, ${fullName}`)
    })
  }

  test('an existing email is rejected, whatever its case', async ({ page, registerPage }) => {
    await registerPage.goto()
    await registerPage.register({ email: 'USER@Ducker.Shop', name: 'Copy Cat', password: 'long-enough-1' })

    await expect(registerPage.errors).toContainText('An account with this email already exists')
    await expect(page).toHaveURL('/register')
  })
})
