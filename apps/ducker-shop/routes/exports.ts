import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { field, requireApi, userOf } from '../http.ts'
import { createExport, exportFile, exportJobs, exportStatus, type ExportFormat } from '../store.ts'

// Export jobs, mounted under /api
export const exportsApi = Router()

exportsApi.post('/exports', requireApi(), (req, res) => {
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

exportsApi.get('/exports/:id', requireApi(), (req, res) => {
  const job = exportJobs.get(String(req.params.id))
  if (!job || job.userId !== userOf(res).id) {
    res.status(404).json({ error: 'Export not found' })
    return
  }
  res.json(exportStatus(job))
})

exportsApi.get('/exports/:id/file', requireApi(), (req, res) => {
  const job = exportJobs.get(String(req.params.id))
  if (!job || job.userId !== userOf(res).id) {
    res.status(404).json({ error: 'Export not found' })
    return
  }
  // Seeded bug: the file is served while the job is still running (an empty or partial export)
  if (exportStatus(job).status !== 'completed' && !bugs.has('export-file-early')) {
    res.status(409).json({ error: 'Export not ready' })
    return
  }
  const file = exportFile(job)
  res.attachment(file.filename).type(file.type).send(file.body)
})
