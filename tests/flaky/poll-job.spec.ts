import { test, expect } from '@fixtures'
import { ExportJob } from '@api/schemas'

test.describe('Background jobs', () => {
  test('waits for the export job with expect.poll, not with a sleep', async ({ newCustomerApi }) => {
    const { api } = await newCustomerApi()
    const created = await api.request.post('/api/exports', { data: { format: 'csv' } })
    expect(created.status()).toBe(202)
    const job = ExportJob.parse(await created.json())

    await expect
      .poll(
        async () => {
          const response = await api.request.get(`/api/exports/${job.id}`)
          return ExportJob.parse(await response.json()).status
        },
        { message: `export ${job.id} never completed`, timeout: 10_000, intervals: [250, 500, 1000] },
      )
      .toBe('completed')

    await expect(await api.request.get(`/api/exports/${job.id}/file`)).toBeOK()
  })
})
