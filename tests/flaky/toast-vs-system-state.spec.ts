import { z } from 'zod'
import { test, expect } from '@fixtures'
import { ExportJob } from '@api/schemas'
import { TEST_CARDS } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

// What the API says about one order: only the field this test synchronises on
const OrderStatus = z.object({ status: z.string() })
const OrderId = z.object({ id: z.string() })

test.describe('Toast vs system state', () => {
  test('"Export requested" is not "export ready"', async ({ page, customer: _customer, accountPage }) => {
    // Test hook: this customer's export jobs wait until the test releases them, so "not ready yet" is a state
    // the test controls, not a race against the job's real timer
    await expect(await page.request.post('/api/test/exports/hold')).toBeOK()
    await accountPage.goto()
    const created = page.waitForResponse((r) => r.url().endsWith('/api/exports') && r.request().method() === 'POST')
    await accountPage.exports.request('CSV')

    await expect(accountPage.exports.status).toHaveText('Export requested')
    const job = ExportJob.parse(await (await created).json())

    // The toast only means the server accepted the request. The file is not there yet:
    expect((await page.request.get(`/api/exports/${job.id}/file`)).status()).toBe(409)

    // The job finishes. Synchronise on the real state of the system, then on the UI that reflects it
    await expect(await page.request.post(`/api/test/exports/${job.id}/release`)).toBeOK()
    await expect
      .poll(async () => ExportJob.parse(await (await page.request.get(`/api/exports/${job.id}`)).json()).status)
      .toBe('completed')
    await expect(accountPage.exports.downloadLink('CSV')).toBeVisible()
  })

  test('"Order confirmed" on screen is not the order confirmed in the system', async ({
    page,
    customer: _customer,
    homePage,
    checkoutPage,
    orderPage,
    accountPage,
  }) => {
    await homePage.goto()
    await homePage.product('Classic Duck').addToCart()
    await checkoutPage.goto()
    await checkoutPage.fillShipping({
      name: 'Quinn Tester',
      address: '1 Pond Street',
      method: 'Standard',
      deliveryDate: isoDateFromToday(7),
    })

    // Synchronise on *this* order: its id comes from the response, not from the newest row in a list.
    // Not waitForResponse + response.json(): the app navigates to the order page right after the response,
    // and the body of a response the page navigated away from is gone. route.fetch() reads it on the way through.
    let orderCreated!: (id: string) => void
    const orderId = new Promise<string>((resolve) => (orderCreated = resolve))
    await page.route('**/api/orders', async (route) => {
      const response = await route.fetch()
      orderCreated(OrderId.parse(await response.json()).id)
      await route.fulfill({ response })
    })
    await checkoutPage.pay(TEST_CARDS.approved)
    const id = await orderId

    await expect(orderPage.heading).toHaveText('Order confirmed')
    // Wait for the actual backend state
    await expect
      .poll(async () => OrderStatus.parse(await (await page.request.get(`/api/orders/${id}`)).json()).status)
      .toBe('confirmed')
    await accountPage.goto()
    // $9.99 + $4.99 standard shipping
    await expect(accountPage.order(id)).toContainText('$14.98')
  })
})
