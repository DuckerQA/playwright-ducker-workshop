// Where the shop's mutable state lives. Locally there is one copy for the whole process.
// On the hosted demo (sandbox.ts) every request runs with its visitor's own copy, so requests
// from different visitors can run at the same time without seeing each other's data.
import { AsyncLocalStorage } from 'node:async_hooks'

export type Scope = Map<string, object>

export const requestScope = new AsyncLocalStorage<Scope>()

// Every piece of state by name, with how to create it fresh (the seed data)
export const registry = new Map<string, () => object>()

// The returned object behaves like the one `initial` creates, but each access goes to the copy
// of the current request's scope (or the process-wide copy when there is no scope)
export function perVisitor<T extends object>(name: string, initial: () => T): T {
  registry.set(name, initial)
  const shared = initial()
  const current = () => (requestScope.getStore()?.get(name) as T | undefined) ?? shared

  return new Proxy(shared, {
    get(_target, prop) {
      const target = current()
      const value: unknown = Reflect.get(target, prop, target)
      // Map and Array methods must run on the real object, not on the proxy
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value
    },
    set: (_target, prop, value) => Reflect.set(current(), prop, value),
    has: (_target, prop) => Reflect.has(current(), prop),
    deleteProperty: (_target, prop) => Reflect.deleteProperty(current(), prop),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_target, prop) => Reflect.getOwnPropertyDescriptor(current(), prop),
  })
}
