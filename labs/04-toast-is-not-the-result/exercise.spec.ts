import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'

test('a customer exports their orders', async ({ customer, accountPage }) => {
  await customer.api.createOrder(buildOrder())

  await accountPage.goto()
  await accountPage.exports.request('CSV')

  await expect(accountPage.exports.status).toHaveText('Export requested')
  await expect(accountPage.exports.downloadLink('CSV')).toBeVisible({ timeout: 10_000 })
})
