import { test, expect } from '@fixtures'
import { ApiError, ExportJob } from '@api/schemas'

test.describe('Exports API', { tag: '@api' }, () => {
  test('free plan: CSV is accepted, PDF is 403', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()

    const csv = await api.request.post('/api/exports', { data: { format: 'csv' } })
    expect(csv.status()).toBe(202)
    const body: unknown = await csv.json()
    expect(body).toMatchSchema(ExportJob)

    const pdf = await api.request.post('/api/exports', { data: { format: 'pdf' } })
    expect(pdf.status()).toBe(403)
    expect(await pdf.json()).toMatchObject({ code: 'plan_required' })
  })

  test('premium plan: PDF is accepted', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi({ plan: 'premium' })
    const response = await api.request.post('/api/exports', { data: { format: 'pdf' } })

    expect(response.status()).toBe(202)
    expect(response.headers()['location']).toMatch(/^\/api\/exports\/EX-/)
  })

  test('an unknown format is rejected', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()
    const response = await api.request.post('/api/exports', { data: { format: 'xlsx' } })

    expect(response.status()).toBe(400)
    const body: unknown = await response.json()
    expect(body).toMatchSchema(ApiError)
  })

  test("another customer's export is invisible", async ({ newCustomerApi }) => {
    const alice = await newCustomerApi()
    const bob = await newCustomerApi()
    const job = ExportJob.parse(
      await (await alice.api.request.post('/api/exports', { data: { format: 'csv' } })).json(),
    )

    expect((await bob.api.request.get(`/api/exports/${job.id}`)).status()).toBe(404)
    expect((await bob.api.request.get(`/api/exports/${job.id}/file`)).status()).toBe(404)
  })
})
