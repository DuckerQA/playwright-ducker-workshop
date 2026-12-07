import { test, expect } from '@fixtures'
import { buildOrder } from '@factories/order'
import { isoDateFromToday } from '@utils/dates'

test.describe('Account dashboard', () => {
  test('shows the right numbers for a customer with two orders', async ({ customer, accountPage }) => {
    // Preconditions through the API: fast, and not what this test is about
    await customer.api.createOrder(buildOrder({ items: [{ productId: 'classic', quantity: 1 }] })) // 9.99 + 4.99
    await customer.api.createOrder(buildOrder({ items: [{ productId: 'astronaut', quantity: 3 }] })) // 59.97, free shipping

    await accountPage.goto()

    // Soft assertions: one run reports every wrong widget, not only the first
    await expect.soft(accountPage.widgets.orders).toHaveText('2')
    await expect.soft(accountPage.widgets.spent).toHaveText('$74.95')
    await expect.soft(accountPage.widgets.role).toHaveText('user')
    // The account was made a moment ago: today's date, worked out by the test, not read back from the app
    await expect.soft(accountPage.widgets.memberSince).toHaveText(isoDateFromToday(0))
    await expect(accountPage.orderRows).toHaveCount(2)
  })
})
