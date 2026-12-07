import { test, expect, type CreatedUser } from '@fixtures'
import { ApiError, User, UserList } from '@api/schemas'
import { buildUser } from '@factories/user'

test.describe('Users API', { tag: '@api' }, () => {
  test.describe('permissions matrix', () => {
    // Who may list users
    const list = [
      { role: undefined, status: 401 },
      { role: 'user', status: 403 },
      { role: 'editor', status: 200 },
      { role: 'admin', status: 200 },
    ] as const
    for (const { role, status } of list) {
      test(`${role ?? 'anonymous'}: GET /api/users -> ${status}`, async ({ newApiContext }) => {
        const api = await newApiContext(role)
        expect((await api.get('/api/users')).status()).toBe(status)
      })
    }

    // Who may NOT create users (admin creation is covered by the lifecycle test)
    const createForbidden = [
      { role: undefined, status: 401 },
      { role: 'user', status: 403 },
      { role: 'editor', status: 403 },
    ] as const
    for (const { role, status } of createForbidden) {
      test(`${role ?? 'anonymous'}: POST /api/users -> ${status}`, async ({ newApiContext }) => {
        const api = await newApiContext(role)
        const input = buildUser()

        expect((await api.post('/api/users', { data: input })).status()).toBe(status)
        // ...and the account really does not exist
        const admin = await newApiContext('admin')
        expect(await (await admin.get('/api/users', { params: { q: input.email } })).json()).toEqual([])
      })
    }
  })

  test('full lifecycle: create, read, update, delete', async ({ newApiContext, trackRegisteredUser }) => {
    const admin = await newApiContext('admin')
    const input = buildUser()
    // Created through the raw API, not createUser(): if a step fails before "delete", the teardown removes it
    trackRegisteredUser(input.email)
    let created!: User

    await test.step('create', async () => {
      const response = await admin.post('/api/users', { data: input })
      expect(response.status()).toBe(201)
      const body: unknown = await response.json()
      expect(body).toMatchSchema(User)
      created = User.parse(body)
      expect(created).toMatchObject({ email: input.email, name: input.name, role: 'user', status: 'active' })
      expect(response.headers()['location']).toBe(`/api/users/${created.id}`)
    })

    await test.step('read', async () => {
      const response = await admin.get(`/api/users/${created.id}`)
      await expect(response).toBeOK()
      expect(await response.json()).toEqual(created)
    })

    await test.step('update role and status', async () => {
      const response = await admin.patch(`/api/users/${created.id}`, { data: { role: 'editor', status: 'inactive' } })
      await expect(response).toBeOK()
      expect(await response.json()).toMatchObject({ role: 'editor', status: 'inactive' })
      // The response only echoes the change: read it back to see it was saved
      const reread = await admin.get(`/api/users/${created.id}`)
      await expect(reread).toBeOK()
      expect(await reread.json()).toEqual({ ...created, role: 'editor', status: 'inactive' })
    })

    await test.step('delete', async () => {
      expect((await admin.delete(`/api/users/${created.id}`)).status()).toBe(204)
      expect((await admin.get(`/api/users/${created.id}`)).status()).toBe(404)
    })
  })

  test.describe('validation', () => {
    const invalid = [
      { case: 'invalid email', patch: { email: 'not-an-email' }, field: 'email' },
      { case: 'email without domain', patch: { email: 'duck@' }, field: 'email' },
      { case: 'short password', patch: { password: 'short' }, field: 'password' },
      { case: 'unknown role', patch: { role: 'superuser' }, field: 'role' },
      { case: 'blank name', patch: { name: '   ' }, field: 'name' },
    ] as const

    for (const { case: name, patch, field } of invalid) {
      test(`rejects ${name}`, async ({ newApiContext }) => {
        const admin = await newApiContext('admin')
        const input = { ...buildUser(), ...patch }

        const response = await admin.post('/api/users', { data: input })

        expect(response.status()).toBe(400)
        const body: unknown = await response.json()
        expect(body).toMatchSchema(ApiError)
        expect(body).toMatchObject({ details: expect.arrayContaining([expect.objectContaining({ field })]) })
        // And nothing was created
        const list = UserList.parse(await (await admin.get('/api/users', { params: { q: input.email } })).json())
        expect(list).toEqual([])
      })
    }

    test('rejects a duplicate email with 409', async ({ newApiContext }) => {
      const admin = await newApiContext('admin')
      const response = await admin.post('/api/users', { data: buildUser({ email: 'USER@ducker.shop' }) })
      expect(response.status()).toBe(409)
    })
  })

  test('an admin cannot delete their own account', async ({ newApiContext }) => {
    const admin = await newApiContext('admin')
    const me = User.parse(await (await admin.get('/api/auth/me')).json())

    expect((await admin.delete(`/api/users/${me.id}`)).status()).toBe(409)
  })

  test('responses never contain passwords or 2FA secrets', async ({ newApiContext, createUser }) => {
    const user: CreatedUser = await createUser()
    const admin = await newApiContext('admin')

    const text = await (await admin.get('/api/users')).text()

    // UserList uses strict objects: any extra field (password, totpSecret...) fails the schema
    const body: unknown = JSON.parse(text)
    expect(body).toMatchSchema(UserList)
    expect(text).not.toContain(user.password)
    expect(text).not.toMatch(/password|totp/i)
  })
})
