// Progressive enhancement: without JS the form posts to /checkout. With JS it calls the API.
const form = document.getElementById('checkout-form')
const errorBox = document.getElementById('checkout-error')
const checkoutFlags = JSON.parse(document.getElementById('checkout-bugs').textContent)
const leakErrors = hasBug(checkoutFlags, 'payment-error-leak')

// The delivery estimate follows the chosen shipping method
const estimates = JSON.parse(document.getElementById('delivery-estimates').textContent)
const estimateEl = document.querySelector('[data-testid="delivery-estimate"]')
form?.addEventListener('change', (event) => {
  if (event.target.name !== 'shippingMethod' || hasBug(checkoutFlags, 'delivery-estimate-stale')) return
  estimateEl.textContent = tr(estimates[event.target.value])
})

// The date input gives yyyy-mm-dd in every current browser: send it as it is.
// Seeded bug: an old "Safari fix" sniffs the user agent and reformats the date, which the API rejects.
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
function deliveryDate(value) {
  if (!(isSafari && hasBug(checkoutFlags, 'webkit-date-format'))) return value
  const [year, month, day] = String(value).split('-')
  return `${day}/${month}/${year}`
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const payload = {
    items: JSON.parse(document.getElementById('cart-data').textContent),
    currency: 'USD',
    shippingMethod: data.get('shippingMethod'),
    deliveryDate: deliveryDate(data.get('deliveryDate')),
    discountCode: data.get('discountCode') || undefined,
    shippingAddress: { name: data.get('name'), address: data.get('address') },
    cardNumber: data.get('cardNumber'),
  }
  errorBox.textContent = ''
  // One order per click: a second click while the first request is in flight does nothing
  // aria-disabled, not disabled: the focused button keeps focus while the order is placed
  const button = form.querySelector('[type="submit"]')
  if (button.getAttribute('aria-disabled') === 'true') return
  button.setAttribute('aria-disabled', 'true')
  let response
  try {
    response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    button.removeAttribute('aria-disabled')
    errorBox.textContent = tr('We could not reach the shop. Check your connection and try again.')
    return
  }
  const body = await response.json().catch(() => ({}))
  if (response.ok) {
    location.assign(`/orders/${body.id}`)
    return
  }
  button.removeAttribute('aria-disabled')
  if (response.status === 402) {
    const expired = body.code === 'expired_card' && !hasBug(checkoutFlags, 'expired-card-generic')
    errorBox.textContent = leakErrors
      ? tr('Payment failed: {status} {code}', { status: response.status, code: body.code })
      : expired
        ? tr('Your card has expired. Please use a different card.')
        : tr('Payment declined. Please use a different card.')
    return
  }
  // English shows the API's field path and message as they are; the other languages a label and a translation
  const details = (body.details ?? []).map((d) => `${tr(d.field)}: ${tr(d.message)}`)
  // No field errors (a 5xx, an unexpected status): nothing for the user to fix, so don't ask them to
  if (details.length === 0) {
    errorBox.textContent = tr('Something went wrong on our side. Please try again in a moment.')
    return
  }
  errorBox.textContent = [tr('Please fix the following:'), ...details].join(' ')
})
