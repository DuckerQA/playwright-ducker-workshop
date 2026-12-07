import fs from 'node:fs/promises'
import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.describe('Order exports', () => {
  // The job takes up to ~2.5 s plus polling: allow for it explicitly instead of a global timeout bump
  const ready = { timeout: 10_000 }

  test('a customer downloads their orders as CSV', async ({ page, customer, accountPage }) => {
    const order = await customer.api.createOrder(buildOrder())

    await accountPage.goto()
    await accountPage.exports.request('CSV')
    await expect(accountPage.exports.downloadLink('CSV')).toBeVisible(ready)

    const downloadEvent = page.waitForEvent('download')
    await accountPage.exports.downloadLink('CSV').click()
    const download = await downloadEvent

    expect(download.suggestedFilename()).toMatch(/^orders-\d{4}-\d{2}-\d{2}\.csv$/)
    const csv = await fs.readFile(await download.path(), 'utf8')
    expect(csv.trim().split('\n')).toEqual([
      'order,date,total',
      // buildOrder(): one Debug Duck ($14.50) + standard shipping ($4.99)
      `${order.id},${isoDateFromToday(0)},19.49`,
    ])
  })

  test('a Premium customer gets a real PDF', async ({ page, premiumCustomer: _premium, accountPage }) => {
    await accountPage.goto()
    await expect(accountPage.exports.plan).toHaveText('premium')
    await accountPage.exports.request('PDF')
    await expect(accountPage.exports.downloadLink('PDF')).toBeVisible(ready)

    const downloadEvent = page.waitForEvent('download')
    await accountPage.exports.downloadLink('PDF').click()
    const download = await downloadEvent

    expect(download.suggestedFilename()).toMatch(/\.pdf$/)
    const bytes = await fs.readFile(await download.path())
    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-')
  })

  test('a free customer cannot start a PDF export and is told why', async ({ customer: _customer, accountPage }) => {
    await accountPage.goto()

    await expect(accountPage.exports.plan).toHaveText('free')
    await expect(accountPage.exports.button('PDF')).toBeDisabled()
    await expect(accountPage.exports.button('PDF')).toHaveAccessibleDescription('PDF export is a Premium feature.')
  })
})
