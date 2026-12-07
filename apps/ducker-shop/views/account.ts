import type { User } from '../data.ts'
import type { Order } from '../store.ts'
import { esc, layout, messagePage, money, type ViewContext } from './layout.ts'
import { exportsPanel } from './exports.ts'

export function accountPage(ctx: ViewContext, user: User, orders: Order[]) {
  const spent = orders.reduce((sum, o) => sum + (ctx.bugs.has('dashboard-wrong-total') ? o.subtotal : o.total), 0)
  const rows = orders
    .map(
      (o) => `
        <tr>
          <th scope="row"><a href="/orders/${o.id}">${o.id}</a></th>
          <td>${o.createdAt.slice(0, 10)}</td>
          <td>${money(o.total)}</td>
        </tr>`,
    )
    .join('')
  const ordersTable = orders.length
    ? `<table>
      <caption>Your orders</caption>
      <thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Total</th></tr></thead>
      <tbody>${rows}
      </tbody>
    </table>`
    : '<p>No orders yet.</p>'
  const widget = (label: string, testId: string, value: string) =>
    `<div class="widget"><dt>${label}</dt><dd data-testid="${testId}">${esc(value)}</dd></div>`
  return layout(
    ctx,
    'Account',
    `    <h1>Hello, ${esc(user.name)}</h1>
    <dl data-testid="profile">
      <dt>Email</dt><dd>${esc(user.email)}</dd>
      <dt>Role</dt><dd>${user.role}</dd>
      <dt>Plan</dt><dd>${user.plan}</dd>
    </dl>
    <section aria-labelledby="dashboard-title">
      <h2 id="dashboard-title">Dashboard</h2>
      <dl class="widgets">
        ${widget('Orders', 'widget-orders', String(orders.length))}
        ${widget('Total spent', 'widget-spent', money(spent))}
        ${widget('Role', 'widget-role', user.role)}
        ${widget('Member since', 'widget-member-since', user.createdAt)}
      </dl>
    </section>
    ${ordersTable}
    ${exportsPanel(user)}`,
  )
}

export function orderPage(ctx: ViewContext, order: Order) {
  const value = ctx.bugs.has('analytics-wrong-value') ? Math.round(order.total * 100) : order.total
  const event = JSON.stringify({ event: 'purchase', orderId: order.id, value, currency: order.currency })
  const items = order.items.map((i) => `<li>${i.quantity} × ${esc(i.name)}</li>`).join('')
  return layout(
    ctx,
    'Order confirmed',
    `    <h1>Order confirmed</h1>
    <dl data-testid="order-summary">
      <dt>Order number</dt><dd data-testid="order-number">${order.id}</dd>
      <dt>Delivery date</dt><dd>${order.deliveryDate}</dd>
      <dt>Total</dt><dd data-testid="order-total">${money(order.total)}</dd>
    </dl>
    <ul>${items}</ul>`,
    `<script id="analytics-event" type="application/json">${event.replace(/</g, '\\u003c')}</script>
  <script src="/analytics.js" defer></script>`,
  )
}

export const orderNotFound = (ctx: ViewContext) => messagePage(ctx, 'Order not found', 'We could not find that order.')
