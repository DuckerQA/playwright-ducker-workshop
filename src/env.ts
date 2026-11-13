import fs from 'node:fs'
import { z } from 'zod'

// Variables already set in the shell (CI secrets) win over .env
if (fs.existsSync('.env')) process.loadEnvFile('.env')

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  BASE_URL: z.url().optional(),
  USER_EMAIL: z.email(),
  USER_PASSWORD: z.string().min(1),
  EDITOR_EMAIL: z.email(),
  EDITOR_PASSWORD: z.string().min(1),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(1),
  ADMIN_TOTP_SECRET: z.string().regex(/^[A-Z2-7]+=*$/, 'Must be a base32 string'),
  BASIC_AUTH_USER: z.string().min(1),
  BASIC_AUTH_PASSWORD: z.string().min(1),
})

const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  // Fail before any browser starts, with a message that says what to fix (and never prints values)
  throw new Error(`Invalid test environment. Copy .env.example to .env.\n${z.prettifyError(parsed.error)}`)
}

const data = parsed.data

export const env = {
  port: data.PORT,
  baseURL: data.BASE_URL ?? `http://localhost:${data.PORT}`,
  // Only start the local shop when no external environment is given
  startShop: !data.BASE_URL,
  credentials: {
    user: { email: data.USER_EMAIL, password: data.USER_PASSWORD },
    editor: { email: data.EDITOR_EMAIL, password: data.EDITOR_PASSWORD },
    admin: { email: data.ADMIN_EMAIL, password: data.ADMIN_PASSWORD },
  },
  adminTotpSecret: data.ADMIN_TOTP_SECRET,
  basicAuth: { username: data.BASIC_AUTH_USER, password: data.BASIC_AUTH_PASSWORD },
}

export type Role = keyof typeof env.credentials
