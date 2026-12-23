import { test as base, expect } from '@playwright/test'

// @demo: proof for the stop-writing-helpers article. Fixtures are lazy, built after their dependencies
// and torn down before them. It checks Playwright, not the shop.
const log: string[] = []

const test = base.extend<{ adminPage: string; editorPage: string; usersTable: string }>({
  adminPage: async ({}, use) => {
    log.push('set up adminPage')
    await use('admin')
    log.push('tear down adminPage')
  },
  editorPage: async ({}, use) => {
    log.push('set up editorPage')
    await use('editor')
    log.push('tear down editorPage')
  },
  // Depends on adminPage, like adminUsersPage depends on page
  usersTable: async ({ adminPage }, use) => {
    log.push('set up usersTable')
    await use(`users table as ${adminPage}`)
    log.push('tear down usersTable')
  },
})

test.describe('Fixture setup', { tag: '@demo' }, () => {
  // Serial: each test reads the log the previous one left, so they share a worker and run in order
  test.describe.configure({ mode: 'serial' })

  // A retry or --repeat-each may reuse the worker, and the log with it
  test.beforeAll(() => {
    log.length = 0
  })

  test('only the fixtures a test asks for are set up', ({ editorPage }) => {
    expect(editorPage).toBe('editor')
    expect(log).toEqual(['set up editorPage'])
  })

  test('a fixture is set up after the fixtures it depends on...', ({ usersTable }) => {
    expect(usersTable).toBe('users table as admin')
    expect(log.slice(2)).toEqual(['set up adminPage', 'set up usersTable'])
  })

  test('...and torn down before them', () => {
    expect(log.slice(4)).toEqual(['tear down usersTable', 'tear down adminPage'])
  })
})
