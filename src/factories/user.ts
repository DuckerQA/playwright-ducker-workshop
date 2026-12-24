import { randomUUID } from 'node:crypto'
import { z } from 'zod'

export const NewUserSchema = z.strictObject({
  email: z.email(),
  name: z.string().min(1),
  role: z.enum(['user', 'editor', 'admin']),
  password: z.string().min(1),
  status: z.enum(['active', 'inactive']).optional(),
  plan: z.enum(['free', 'premium']).optional(),
})

export type NewUser = z.infer<typeof NewUserSchema>

// A full randomUUID per call, not Date.now() (parallel workers can hit the same millisecond) and not shortened:
// a collision is astronomically unlikely, not impossible.
// parse() checks the overrides too: a typo like role: 'admn' throws here, not as a confusing 400 from the app.
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = randomUUID()
  return NewUserSchema.parse({
    email: `qa-${id}@ducker.test`,
    name: `QA Customer ${id}`,
    role: 'user',
    password: `pw-${randomUUID()}`,
    ...overrides,
  })
}
