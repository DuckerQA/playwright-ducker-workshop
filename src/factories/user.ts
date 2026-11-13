import { randomUUID } from 'node:crypto'

export interface NewUser {
  email: string
  name: string
  role: 'user' | 'editor' | 'admin'
  password: string
  status?: 'active' | 'inactive'
  plan?: 'free' | 'premium'
}

// Unique per call, so parallel workers never fight over the same account
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = randomUUID().slice(0, 8)
  return {
    email: `qa-${id}@ducker.test`,
    name: `QA Customer ${id}`,
    role: 'user',
    password: `pw-${randomUUID()}`,
    ...overrides,
  }
}
