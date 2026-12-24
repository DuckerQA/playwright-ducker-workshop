import { clientBugs } from '../bugs.ts'
import { deliveryEstimates, shippingMethods, type ShippingMethod } from '../data.ts'
import { translateText } from '../i18n.ts'
import type { FieldError } from '../store.ts'
import { esc, fieldErrors, layout, money, type ViewContext } from './layout.ts'
import type { CartLine } from './shop.ts'

export interface CheckoutValues {
  name?: string
  address?: string
  shippingMethod?: string
  deliveryDate?: string
  discountCode?: string
}

export function checkoutPage(
  ctx: ViewContext,
  lines: CartLine[],
  {
    errors = [],
    values = {},
    paymentError,
  }: { errors?: FieldError[]; values?: CheckoutValues; paymentError?: string } = {},
) {
  const { tr } = ctx
  if (!lines.length) {
    return layout(
      ctx,
      tr('Checkout'),
      `    <h1>${tr('Checkout')}</h1>\n    <p>${tr('Your cart is empty. {link}.', { link: `<a href="/">${tr('Find a duck')}</a>` })}</p>`,
    )
  }
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0)
  // Seeded bug: each item also carries the price shown, which the client then sends with the order
  const items = JSON.stringify(
    lines.map((l) => ({
      productId: l.product.id,
      quantity: l.quantity,
      ...(ctx.bugs.has('checkout-sends-price') && { price: l.product.price }),
    })),
  )
  const method = (values.shippingMethod === 'express' ? 'express' : 'standard') satisfies ShippingMethod
  const radio = (id: keyof typeof shippingMethods, label: string) =>
    `<label><input type="radio" name="shippingMethod" value="${id}"${method === id ? ' checked' : ''}> ${label} (${money(shippingMethods[id])})</label>`
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  return layout(
    ctx,
    tr('Checkout'),
    `    <h1>${tr('Checkout')}</h1>
    <div class="checkout-layout">
    <aside class="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">${tr('Order summary')}</h2>
      <ul class="summary-items">${lines
        .map(
          (l) => `
        <li><img src="/img/${l.product.id}" alt="" width="48" height="48"><span>${l.quantity} × ${esc(l.product.name)}</span><span>${money(l.product.price * l.quantity)}</span></li>`,
        )
        .join('')}
      </ul>
      <p class="summary-total">${tr('Subtotal')} <strong data-testid="checkout-subtotal">${money(subtotal)}</strong></p>
      <p class="summary-note">${tr('Shipping and discounts are calculated when you place the order. Standard shipping is free from $50.')}</p>
    </aside>
    <form id="checkout-form" method="post" action="/checkout" class="stack-form" novalidate>
      <div id="checkout-error" class="error" role="alert">${paymentError ? esc(translateText(ctx.lang, paymentError)) : ''}${fieldErrors(ctx, errors)}</div>
      <div class="field"><label for="name">${tr('Full name')}</label><input id="name" name="name" autocomplete="name" value="${esc(values.name ?? '')}" required></div>
      <div class="field"><label for="address">${tr('Address')}</label><input id="address" name="address" autocomplete="street-address" value="${esc(values.address ?? '')}" required></div>
      <fieldset>
        <legend>${tr('Shipping method')}</legend>
        ${radio('standard', tr('Standard'))}
        ${radio('express', tr('Express'))}
      </fieldset>
      <p class="summary-note">${tr('Estimated delivery:')} <output data-testid="delivery-estimate" aria-live="polite">${translateText(ctx.lang, deliveryEstimates[method])}</output></p>
      <div class="field"><label for="deliveryDate">${tr('Delivery date')}</label><input id="deliveryDate" name="deliveryDate" type="date" min="${tomorrow}" value="${esc(values.deliveryDate ?? '')}" required></div>
      <div class="field"><label for="discountCode">${tr('Discount code')}</label><input id="discountCode" name="discountCode" value="${esc(values.discountCode ?? '')}"></div>
      <div class="field"><label for="cardNumber">${tr('Card number')}</label><input id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="cc-number" required></div>
      <button type="submit">${tr('Place order')}</button>
    </form>
    </div>`,
    `<script id="cart-data" type="application/json">${items}</script>
  <script id="delivery-estimates" type="application/json">${JSON.stringify(deliveryEstimates)}</script>
  <script id="checkout-bugs" type="application/json">${JSON.stringify(
    clientBugs(
      [...ctx.bugs].filter(
        (b) =>
          b === 'payment-error-leak' ||
          b === 'webkit-date-format' ||
          b === 'delivery-estimate-stale' ||
          b === 'expired-card-generic',
      ),
    ),
  )}</script>
  <script src="/checkout.js" defer></script>`,
  )
}
