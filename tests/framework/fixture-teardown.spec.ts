import { test, expect } from '@fixtures'

// @demo: proof for the stop-writing-helpers article. Teardown after use() runs even when the test fails.
// It checks Playwright, not the shop, so no seeded bug can fail it. Mutation check: with the cleanUpEach()
// line in createUser commented out, the second test goes red.
test.describe('Fixture teardown', { tag: '@demo' }, () => {
  // Serial: the second test checks what the first one left behind, so they share a worker and run in order
  test.describe.configure({ mode: 'serial' })
  // test.fail() accepts any failure, so the first test only records; the second one asserts
  let email = ''
  let existedDuringTest = false

  test('a test that fails after createUser...', async ({ createUser, adminApi }) => {
    test.fail() // Fails on purpose: the point is what happens after it
    const user = await createUser()
    email = user.email
    existedDuringTest = (await adminApi.findUserByEmail(email)) !== undefined

    expect(user.role, 'failing on purpose').toBe('admin')
  })

  test('...still gets its user deleted by the fixture teardown', async ({ adminApi }) => {
    expect(existedDuringTest).toBe(true)
    expect(await adminApi.findUserByEmail(email)).toBeUndefined()
  })
})
