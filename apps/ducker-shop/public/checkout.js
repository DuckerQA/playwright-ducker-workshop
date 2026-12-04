// Progressive enhancement: without JS the form posts to /checkout. With JS it calls the API.
const form = document.getElementById('checkout-form')
const errorBox = document.getElementById('checkout-error')
const leakErrors = hasBug(JSON.parse(document.getElementById('checkout-bugs').textContent), 'payment-error-leak')

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const payload = {
    items: JSON.parse(document.getElementById('cart-data').textContent),
    currency: 'USD',
    shippingMethod: data.get('shippingMethod'),
    deliveryDate: data.get('deliveryDate'),
    discountCode: data.get('discountCode') || undefined,
    shippingAddress: { name: data.get('name'), address: data.get('address') },
    cardNumber: data.get('cardNumber'),
  }
  errorBox.textContent = ''
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const body = await response.json().catch(() => ({}))
  if (response.ok) {
    location.assign(`/orders/${body.id}`)
    return
  }
  if (response.status === 402) {
    errorBox.textContent = leakErrors
      ? `Payment failed: ${response.status} ${body.code}`
      : 'Payment declined. Please use a different card.'
    return
  }
  const details = (body.details ?? []).map((d) => `${d.field}: ${d.message}`)
  errorBox.textContent = ['Please fix the following:', ...details].join(' ')
})
