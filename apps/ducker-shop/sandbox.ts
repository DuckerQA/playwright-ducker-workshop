// Hosted demo (Vercel): the shop keeps its state in memory (store.ts), but serverless instances
// come and go and don't share memory. So every visitor gets a private copy of the state, kept in
// Redis between requests: load it before the route runs, save it before the response goes out.
// Locally and in tests none of this runs; the shop stays a plain in-memory app.
import { randomUUID } from 'node:crypto'
import { Redis } from '@upstash/redis'
import type { NextFunction, Request, Response } from 'express'
import { cookies } from './http.ts'
import { registry, requestScope, type Scope } from './state.ts'

// The part of a Redis client this needs (@upstash/redis in production, a fake in tests)
export interface StateStore {
  get(key: string): Promise<string | null>
  set(key: string, value: string, options: { ex: number }): Promise<unknown>
}

const COOKIE = 'sandbox'
// A sandbox nobody changed for a day is gone; the visitor starts over with the seed data
const TTL_SECONDS = 24 * 60 * 60
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

// JSON has no Map, Set or Infinity (an export held forever has readyAt: Infinity)
export function serialize(scope: Scope) {
  return JSON.stringify(Object.fromEntries(scope), (_key, v: unknown) => {
    if (v instanceof Map) return { $map: [...v] }
    if (v instanceof Set) return { $set: [...v] }
    if (v === Infinity) return { $infinity: true }
    return v
  })
}

export function deserialize(text: string): Record<string, object> {
  return JSON.parse(text, (_key, v: { $map?: unknown[]; $set?: unknown[]; $infinity?: true }) => {
    if (v?.$map) return new Map(v.$map as [unknown, unknown][])
    if (v?.$set) return new Set(v.$set)
    if (v?.$infinity) return Infinity
    return v
  }) as Record<string, object>
}

// Every piece of state: from the saved sandbox, or fresh from the seed when the sandbox lacks it
// (a new visitor, or state added to the shop after the sandbox was saved)
function scopeFrom(saved: Record<string, object>): Scope {
  return new Map([...registry].map(([name, initial]) => [name, saved[name] ?? initial()]))
}

// Upstash added through the Vercel Marketplace sets KV_REST_API_*; a direct Upstash setup uses UPSTASH_REDIS_REST_*
export function redisFromEnv(): StateStore {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  if (!url || !token)
    throw new Error('Hosted shop needs Redis: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN')
  // Values are our own JSON strings; the client must not parse them on the way back
  return new Redis({ url, token, automaticDeserialization: false })
}

export function sandbox(redis: StateStore) {
  const seed = serialize(scopeFrom({}))

  return async (req: Request, res: Response, next: NextFunction) => {
    let id = cookies(req)[COOKIE]
    if (!id || !UUID.test(id)) {
      id = randomUUID()
      res.cookie(COOKIE, id, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: TTL_SECONDS * 1000 })
    }
    const key = `sandbox:${id}`
    const before = (await redis.get(key)) ?? seed
    const scope = scopeFrom(deserialize(before))

    // Save before the response is sent: after that a serverless instance may be frozen.
    // Requests that only read (most of them) cost one GET and no SET.
    const end = res.end.bind(res) as (...args: unknown[]) => Response
    res.end = ((...args: unknown[]) => {
      const after = serialize(scope)
      const saved = after === before ? Promise.resolve() : redis.set(key, after, { ex: TTL_SECONDS })
      saved.catch((error: unknown) => console.error('sandbox save failed', error)).finally(() => end(...args))
      return res
    }) as Response['end']

    requestScope.run(scope, next)
  }
}
