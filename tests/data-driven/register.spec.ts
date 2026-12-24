import { randomInt, randomUUID } from 'node:crypto'
import { faker } from '@faker-js/faker'
import { test, expect } from '@fixtures'

// Replay the Faker-generated values with the seed from the report: FAKER_SEED=<seed> npx playwright test register
function fakerSeed() {
  const fromEnv = process.env.FAKER_SEED
  if (fromEnv === undefined) return randomInt(2 ** 31)
  // Same range as the random seed above; a huge number would also lose precision in Number()
  const seed = Number(fromEnv)
  if (!/^\d+$/.test(fromEnv) || seed >= 2 ** 31) {
    throw new Error(`FAKER_SEED must be a whole number below 2^31, got "${fromEnv}"`)
  }
  return seed
}

test.describe('Registration', () => {
  test('a new user can create an account (Faker, seeded and logged)', async ({
    page,
    registerPage,
    trackRegisteredUser,
  }, testInfo) => {
    // The seed makes the data replayable, not unique: two tests can draw the same seed. Uniqueness comes from
    // the UUID, and the password isn't from Faker, so the attached seed is not enough to rebuild it.
    const seed = fakerSeed()
    faker.seed(seed)
    const user = {
      email: `qa-${randomUUID()}@ducker.test`,
      name: faker.person.fullName(),
      password: `pw-${randomUUID()}`,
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

  test('an existing email is rejected, whatever its case', async ({ page, registerPage, createUser }) => {
    // A throwaway account, not the seeded user every worker shares: with the bug on, the duplicate this test
    // creates must not end up next to an account other tests rely on
    const existing = await createUser()
    await registerPage.goto()
    await registerPage.register({ email: existing.email.toUpperCase(), name: 'Copy Cat', password: 'long-enough-1' })

    await expect(registerPage.errors).toContainText('An account with this email already exists')
    await expect(page).toHaveURL('/register')
  })
})
