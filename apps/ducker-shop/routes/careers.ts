import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { salaryBands } from '../data.ts'
import { view } from '../http.ts'
import { careersPage, salaryNotFound, salaryPage } from '../views/careers.ts'

export const careersApi = Router()

careersApi.get('/salary-bands', (_req, res) => {
  res.json(salaryBands)
})

export const careersPages = Router()

careersPages.get('/careers', (req, res) => {
  res.send(careersPage(view(req)))
})

careersPages.get('/careers/salary/:country/:role', (req, res) => {
  const band = salaryBands.find(
    (b) => b.country === req.params.country.toUpperCase() && b.role === req.params.role.toUpperCase(),
  )
  if (!band) {
    res.status(404).send(salaryNotFound(view(req)))
    return
  }
  const shown =
    bugs.has('salary-wrong-currency') && band.country === 'DE' ? { ...band, currency: 'USD' as const } : band
  res.send(salaryPage(view(req), shown))
})
