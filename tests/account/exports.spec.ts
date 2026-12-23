import fs from 'node:fs/promises'
import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.describe('Order exports', () => {
  // The job takes up to ~2.5 s plus polling: a pre-configured expect for that one slow part,
  // instead of bumping the timeout for every assertion in the suite
  const slowExpect = expect.configure({ timeout: 10_000 })

  test('a customer downloads their orders as CSV', async ({ page, customer, accountPage }) => {
    const order = await customer.api.createOrder(buildOrder())

    await accountPage.goto()
    await accountPage.exports.request('CSV')
    await slowExpect(accountPage.exports.downloadLink('CSV')).toBeVisible()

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

  // premiumAccountPage: a page started from the Premium customer's saved session (storageState), account page
  // already open. Auth and the page object are injected; the test only says what it checks.
  test('a Premium export has a PDF file signature', async ({ premiumPage, premiumAccountPage }) => {
    await expect(premiumAccountPage.exports.plan).toHaveText('premium')
    await premiumAccountPage.exports.request('PDF')
    await slowExpect(premiumAccountPage.exports.downloadLink('PDF')).toBeVisible()

    const downloadEvent = premiumPage.waitForEvent('download')
    await premiumAccountPage.exports.downloadLink('PDF').click()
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
