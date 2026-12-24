// Ducker Shop: a small, server-rendered demo shop for the workshop tests.
// It works without client-side JavaScript; checkout and analytics add JS on top.
//
//   npm run shop                        clean app on http://localhost:3000
//   BUGS=overlay,contrast npm run shop  with seeded bugs (see bugs.ts)

import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import express, { type Express, type NextFunction, type Request, type Response } from 'express'
import { bugs } from './bugs.ts'
import * as data from './data.ts'
import { view } from './http.ts'
import * as store from './store.ts'
import { api } from './routes/api.ts'
import { pages } from './routes/pages.ts'
import { pickupPages } from './routes/pickup.ts'
import { productPages } from './routes/products.ts'
import { careersPages } from './routes/careers.ts'
import { dealsPages } from './routes/deals.ts'
import { registerPages } from './routes/register.ts'
import { litePages } from './routes/lite.ts'
import { profilePages } from './routes/profile.ts'
import { attachStockSocket } from './ws.ts'
import { redisFromEnv, sandbox } from './sandbox.ts'
import { messagePage } from './views/layout.ts'

const port = Number(process.env.PORT ?? 3000)

export interface PluginContext {
  app: Express
  data: typeof data
  store: typeof store
}

const app = express()
app.disable('x-powered-by')
app.use(express.urlencoded({ extended: false }))
app.use(express.json())
app.use(express.static(path.join(import.meta.dirname, 'public')))
// Map library, served from node_modules: no CDN, so the shop also works offline
app.use('/vendor/leaflet', express.static(path.join(import.meta.dirname, '../../node_modules/leaflet/dist')))
// Hosted demo on Vercel: each visitor's state lives in Redis between requests (see sandbox.ts)
if (process.env.VERCEL) app.use(sandbox(redisFromEnv()))

// Extensions that live outside this repo (e.g. extra bugs for blind testing):
//   SHOP_PLUGINS=/abs/path/plugin.mjs npm run shop
// Each module's default export runs before the shop's routes, so it can wrap or replace them.
for (const file of (process.env.SHOP_PLUGINS ?? '').split(',').filter(Boolean)) {
  const plugin = (await import(pathToFileURL(path.resolve(file)).href)) as { default: (ctx: PluginContext) => unknown }
  await plugin.default({ app, data, store })
}

app.use('/api', api)
app.use(pages)
app.use(productPages)
app.use(pickupPages)
app.use(dealsPages)
app.use(careersPages)
app.use(registerPages)
app.use(litePages)
app.use(profilePages)

app.use((req: Request, res: Response) => {
  res.status(404).send(messagePage(view(req), 'Page not found', 'This page does not exist.'))
})

// Errors (including malformed JSON bodies) never expose internals, unless the error-leak bug is on
app.use((error: Error & { status?: number; type?: string }, req: Request, res: Response, _next: NextFunction) => {
  const status = error.status && error.status < 500 ? error.status : 500
  const requestId = randomUUID()
  if (status === 500) console.error(requestId, error)
  const message =
    error.type === 'entity.parse.failed' ? 'Malformed JSON body' : status === 500 ? 'Internal error' : 'Bad request'
  res.status(status).json({ error: message, requestId, ...(bugs.has('error-leak') && { stack: error.stack }) })
})

// On Vercel the platform serves the app (no WebSocket there, so /deals shows no live stock)
if (!process.env.VERCEL) {
  const server = app.listen(port, () => {
    console.log(`Ducker Shop on http://localhost:${port}${bugs.size ? ` with bugs: ${[...bugs].join(', ')}` : ''}`)
  })
  attachStockSocket(server)
}

export default app
