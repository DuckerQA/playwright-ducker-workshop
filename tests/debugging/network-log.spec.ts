import { test, expect } from '@fixtures'

// "Suspect the network? Print every request." Here the log is kept, attached to the report, and asserted on:
// the deals page must ask the API for deals once per load, not once per (re-)mount.
test('the deals page loads its deals with one API call', async ({ page, dealsPage }) => {
  const log: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    log.push(`>> ${request.method()} ${url.pathname}${url.search}`)
  })
  page.on('response', (response) => log.push(`<< ${response.status()} ${new URL(response.url()).pathname}`))

  await dealsPage.goto()
  await expect(dealsPage.status).toHaveText('4 deals')
  // aria-busy stays "true" while any deals request is in flight: after this every load has finished
  await expect(dealsPage.list).toHaveAttribute('aria-busy', 'false')
  await test.info().attach('network-log.txt', { body: log.join('\n') })

  expect(log.filter((line) => line.startsWith('>> GET /api/deals'))).toEqual(['>> GET /api/deals?q='])
})
