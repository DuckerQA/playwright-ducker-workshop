import type { NextFunction, Request, Response } from 'express'
import { bugs } from './bugs.ts'
import type { Role, User } from './data.ts'
import { strings, langFor, translator } from './i18n.ts'
import { carts, findUser, sessions } from './store.ts'
import { messagePage, type ViewContext } from './views/layout.ts'

export function cookies(req: Request): Record<string, string> {
  return Object.fromEntries(
    (req.headers.cookie ?? '')
      .split(';')
      .map((c) => c.trim().split('='))
      .filter(([name]) => name)
      .map(([name, ...value]): [string, string] => [name!, decode(value.join('='))]),
  )
}

// A malformed cookie (e.g. "%E0") must not break every request from that browser
function decode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

// Form and JSON bodies are untrusted input: read them as unknown values
export const field = (req: Request, name: string): unknown => (req.body as Record<string, unknown> | undefined)?.[name]
export const body = (req: Request) => (req.body ?? {}) as Record<string, unknown>

export type SessionState = { state: 'none' } | { state: 'expired' } | { state: 'valid'; user: User; token: string }

// API clients (a mobile app, a test that injects the header) send the session token as a Bearer token
function bearerToken(req: Request) {
  if (bugs.has('bearer-ignored')) return undefined
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')
  return scheme === 'Bearer' && token ? token : undefined
}

export function sessionOf(req: Request, { ignoreExpiry = false } = {}): SessionState {
  const token = cookies(req).session ?? bearerToken(req)
  const session = token ? sessions.get(token) : undefined
  if (!session) return { state: 'none' }
  if (session.expiresAt <= Date.now() && !ignoreExpiry) return { state: 'expired' }
  const user = findUser(session.userId)
  return user ? { state: 'valid', user, token: session.token } : { state: 'none' }
}

export const currentUser = (req: Request) => {
  const s = sessionOf(req)
  return s.state === 'valid' ? s.user : undefined
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie('session', token, { httpOnly: true, sameSite: 'lax', path: '/' })
}

export const peekCart = (req: Request) => carts.get(cookies(req).cart_id ?? '') ?? new Map<string, number>()
export const cartCount = (cart: Map<string, number>) => [...cart.values()].reduce((a, b) => a + b, 0)

export function view(req: Request): ViewContext {
  const lang = langFor(req, cookies(req).lang)
  return {
    bugs,
    user: currentUser(req),
    cartCount: cartCount(peekCart(req)),
    lang,
    t: strings[lang],
    tr: translator(lang),
    path: req.originalUrl,
  }
}

// Only same-site paths, never "//evil.com"
export const safeNext = (value: unknown) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : undefined

// --- Guards ---

export function requirePage(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const s = sessionOf(req)
    if (s.state !== 'valid') {
      const params = new URLSearchParams({ next: req.originalUrl })
      if (s.state === 'expired' && !bugs.has('expiry-no-notice')) params.set('expired', '1')
      res.redirect(303, `/login?${params}`)
      return
    }
    if (roles.length && !roles.includes(s.user.role)) {
      res.status(403).send(messagePage(view(req), 'Access denied', "You don't have access to this page."))
      return
    }
    res.locals.user = s.user
    next()
  }
}

export function requireApi(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Seeded bug: the session check endpoint forgets to look at the expiry
    const s = sessionOf(req, { ignoreExpiry: bugs.has('me-ignores-expiry') && req.path === '/auth/me' })
    if (s.state === 'expired') {
      res.status(401).json({ error: 'Session expired' })
      return
    }
    if (s.state !== 'valid') {
      res.status(401).json({ error: 'Not logged in' })
      return
    }
    if (roles.length && !roles.includes(s.user.role)) {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
    res.locals.user = s.user
    next()
  }
}

export const userOf = (res: Response) => res.locals.user as User
