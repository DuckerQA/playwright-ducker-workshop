import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { deals, products, salaryBands } from '../data.ts'
import { field, requireApi, userOf } from '../http.ts'
import { createExport, exportFile, exportJobs, exportStatus, type ExportFormat } from '../store.ts'

// Mounted under /api, after the ?delay/?fail middleware
export const wave2Api = Router()

// One-letter searches are slow on purpose: their response can arrive after a newer search's
wave2Api.get('/deals', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const result = deals.filter((d) => d.name.toLowerCase().includes(q))
  setTimeout(() => res.json(result), q.length === 1 ? 800 : 0)
})

wave2Api.get('/salary-bands', (_req, res) => {
  res.json(salaryBands)
})

// --- Export jobs ---

wave2Api.post('/exports', requireApi(), (req, res) => {
  const user = userOf(res)
  const format = field(req, 'format')
  if (format !== 'csv' && format !== 'pdf') {
    res.status(400).json({ error: 'Validation failed', details: [{ field: 'format', message: 'Must be csv or pdf' }] })
    return
  }
  if (format === 'pdf' && user.plan !== 'premium' && !bugs.has('pdf-free-plan')) {
    res.status(403).json({ error: 'PDF export requires the Premium plan', code: 'plan_required' })
    return
  }
  const job = createExport(user, format satisfies ExportFormat)
  res.status(202).location(`/api/exports/${job.id}`).json(exportStatus(job))
})

wave2Api.get('/exports/:id', requireApi(), (req, res) => {
  const job = exportJobs.get(String(req.params.id))
  if (!job || job.userId !== userOf(res).id) {
    res.status(404).json({ error: 'Export not found' })
    return
  }
  res.json(exportStatus(job))
})

wave2Api.get('/exports/:id/file', requireApi(), (req, res) => {
  const job = exportJobs.get(String(req.params.id))
  if (!job || job.userId !== userOf(res).id) {
    res.status(404).json({ error: 'Export not found' })
    return
  }
  if (exportStatus(job).status !== 'completed') {
    res.status(409).json({ error: 'Export not ready' })
    return
  }
  const file = exportFile(job)
  res.attachment(file.filename).type(file.type).send(file.body)
})

// --- A tiny GraphQL-style endpoint: dispatches on operationName (enough to practise mocking) ---

export const graphql = Router()

graphql.post('/graphql', (req, res) => {
  const operation = field(req, 'operationName')
  if (operation === 'DuckOfTheDay') {
    const day = Math.floor(Date.now() / 86_400_000)
    const { id, name, price } = products[day % products.length]!
    res.json({ data: { duckOfTheDay: { id, name, price } } })
    return
  }
  res.status(400).json({ errors: [{ message: `Unknown operation: ${String(operation)}` }] })
})
