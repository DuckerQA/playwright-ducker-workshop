import { test, expect } from '@fixtures'
import { ExportJob } from '@api/schemas'

test.describe('Toast vs system state', () => {
  test('"Export requested" is not "export ready"', async ({ page, customer: _customer, accountPage }) => {
    await accountPage.goto()
    const created = page.waitForResponse((r) => r.url().endsWith('/api/exports') && r.request().method() === 'POST')
    await accountPage.exports.request('CSV')

    await expect(accountPage.exports.status).toHaveText('Export requested')
    const job = ExportJob.parse(await (await created).json())

    // The toast only means the server accepted the request. The file is not there yet:
    expect((await page.request.get(`/api/exports/${job.id}/file`)).status()).toBe(409)

    // Synchronise on the real state of the system, then on the UI that reflects it
    await expect
      .poll(async () => ExportJob.parse(await (await page.request.get(`/api/exports/${job.id}`)).json()).status, {
        timeout: 10_000,
      })
      .toBe('completed')
    await expect(accountPage.exports.downloadLink('CSV')).toBeVisible()
  })
})
