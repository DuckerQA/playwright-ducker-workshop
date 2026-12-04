// Service worker: the network always wins; the cache is only the fallback when offline.
// Pages are never stored: they can be private (an account page) and must reflect the session right now.
// Network-first for static files too: after a `git pull` the new CSS shows at once, and another app later run on the
// same localhost port never gets Ducker's files from this cache.
importScripts('/bug-flags.js')
const config = JSON.parse(new URL(location.href).searchParams.get('config') ?? '{"bugs":[]}')
const cachesPages = hasBug(config, 'sw-caches-pages')
// Bump the version when STATIC changes: activate deletes every other cache
const CACHE = 'ducker-static-v2'
const STATIC = ['/offline', '/styles.css', '/fonts/bricolage-grotesque-latin.woff2']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function page(request) {
  const cache = await caches.open(CACHE)
  // Seeded bug: pages are cached and served from the cache first, including private ones
  if (cachesPages) {
    const cached = await cache.match(request)
    if (cached) return cached
  }
  try {
    const response = await fetch(request)
    if (cachesPages && response.ok) await cache.put(request, response.clone())
    return response
  } catch {
    return (await cache.match('/offline')) ?? Response.error()
  }
}

async function staticFile(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(request, response.clone())
    return response
  } catch {
    return (await cache.match(request)) ?? Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  if (event.request.mode === 'navigate') event.respondWith(page(event.request))
  else if (/^\/(styles\.css|fonts\/|img\/)/.test(url.pathname)) event.respondWith(staticFile(event.request))
  // Everything else (API calls) goes to the network untouched
})
