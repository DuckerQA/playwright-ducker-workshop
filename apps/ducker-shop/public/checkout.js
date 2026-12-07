// Progressive enhancement: without JS the form posts to /checkout. With JS it calls the API.
const form = document.getElementById('checkout-form')
const errorBox = document.getElementById('checkout-error')
const checkoutFlags = JSON.parse(document.getElementById('checkout-bugs').textContent)
const leakErrors = hasBug(checkoutFlags, 'payment-error-leak')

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
    errorBox.textContent = 'We could not reach the shop. Check your connection and try again.'
    return
  }
  const body = await response.json().catch(() => ({}))
  if (response.ok) {
    location.assign(`/orders/${body.id}`)
    return
  }
  button.removeAttribute('aria-disabled')
  if (response.status === 402) {
    errorBox.textContent = leakErrors
      ? `Payment failed: ${response.status} ${body.code}`
      : 'Payment declined. Please use a different card.'
    return
  }
  const details = (body.details ?? []).map((d) => `${d.field}: ${d.message}`)
  // No field errors (a 5xx, an unexpected status): nothing for the user to fix, so don't ask them to
  if (details.length === 0) {
    errorBox.textContent = 'Something went wrong on our side. Please try again in a moment.'
    return
  }
  errorBox.textContent = ['Please fix the following:', ...details].join(' ')
})
