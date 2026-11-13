import fs from 'node:fs/promises'
import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'

test('a customer exports their orders', async ({ page, customer, accountPage }) => {
  const order = await customer.api.createOrder(buildOrder())

  await accountPage.goto()
  await accountPage.exports.request('CSV')
  await expect(accountPage.exports.downloadLink('CSV')).toBeVisible({ timeout: 10_000 })

  const download = page.waitForEvent('download')
  await accountPage.exports.downloadLink('CSV').click()
  const csv = await fs.readFile(await (await download).path(), 'utf8')

  expect(csv).toContain(order.id)
})
