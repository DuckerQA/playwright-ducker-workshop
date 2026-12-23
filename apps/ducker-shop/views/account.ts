import type { User } from '../data.ts'
import type { Order } from '../store.ts'
import { translateText } from '../i18n.ts'
import { esc, layout, messagePage, money, type ViewContext } from './layout.ts'
import { exportsPanel } from './exports.ts'

export function accountPage(ctx: ViewContext, user: User, orders: Order[]) {
  const { tr } = ctx
  // Role and plan are stored as English words: shown translated, the data stays as it is
  const role = translateText(ctx.lang, user.role)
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
      <caption>${tr('Your orders')}</caption>
      <thead><tr><th scope="col">${tr('Order')}</th><th scope="col">${tr('Date')}</th><th scope="col">${tr('Total')}</th></tr></thead>
      <tbody>${rows}
      </tbody>
    </table>`
    : `<p>${tr('No orders yet.')}</p>`
  const widget = (label: string, testId: string, value: string) =>
    `<div class="widget"><dt>${label}</dt><dd data-testid="${testId}">${esc(value)}</dd></div>`
  return layout(
    ctx,
    tr('Account'),
    `    <h1>${tr('Hello, {name}', { name: esc(user.name) })}</h1>
    <dl data-testid="profile">
      <dt>${tr('Email')}</dt><dd>${esc(user.email)}</dd>
      <dt>${tr('Role')}</dt><dd>${role}</dd>
      <dt>${tr('Plan')}</dt><dd>${translateText(ctx.lang, user.plan)}</dd>
    </dl>
    <section aria-labelledby="dashboard-title">
      <h2 id="dashboard-title">${tr('Dashboard')}</h2>
      <dl class="widgets">
        ${widget(tr('Orders'), 'widget-orders', String(orders.length))}
        ${widget(tr('Total spent'), 'widget-spent', money(spent))}
        ${widget(tr('Role'), 'widget-role', role)}
        ${widget(tr('Member since'), 'widget-member-since', user.createdAt)}
      </dl>
    </section>
    ${ordersTable}
    ${exportsPanel(user, tr)}`,
  )
}

export function orderPage(ctx: ViewContext, order: Order) {
  const { tr } = ctx
  const value = ctx.bugs.has('analytics-wrong-value') ? Math.round(order.total * 100) : order.total
  const event = JSON.stringify({ event: 'purchase', orderId: order.id, value, currency: order.currency })
  const items = order.items.map((i) => `<li>${i.quantity} × ${esc(i.name)}</li>`).join('')
  return layout(
    ctx,
    tr('Order confirmed'),
    `    <h1>${tr('Order confirmed')}</h1>
    <dl data-testid="order-summary">
      <dt>${tr('Order number')}</dt><dd data-testid="order-number">${order.id}</dd>
      <dt>${tr('Delivery date')}</dt><dd>${order.deliveryDate}</dd>
      <dt>${tr('Total')}</dt><dd data-testid="order-total">${money(order.total)}</dd>
    </dl>
    <ul>${items}</ul>`,
    `<script id="analytics-event" type="application/json">${event.replace(/</g, '\\u003c')}</script>
  <script src="/analytics.js" defer></script>${
    // Seeded bug: a second tag (say, from a tag manager) sends the same event again
    ctx.bugs.has('analytics-double-purchase') ? '\n  <script src="/analytics.js?tag=2" defer></script>' : ''
  }`,
  )
}

export const orderNotFound = (ctx: ViewContext) => messagePage(ctx, 'Order not found', 'We could not find that order.')
