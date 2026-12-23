// Quick view dialog: moves focus in, traps Tab, closes on Escape, returns focus to the opener.
const data = JSON.parse(document.getElementById('quick-view-data').textContent)
const { products } = data
const dialog = document.getElementById('quick-view')
const backdrop = document.querySelector('.modal-backdrop')
const closeButton = document.getElementById('quick-view-close')
const money = (value) => `$${value.toFixed(2)}`
let opener = null

const focusable = () => [...dialog.querySelectorAll('button, [href], input:not([type="hidden"]), select, textarea')]

function open(product, button) {
  opener = button
  document.getElementById('quick-view-image').src = `/img/${product.id}`
  document.getElementById('quick-view-title').textContent = product.name
  document.getElementById('quick-view-description').textContent = product.description
  document.getElementById('quick-view-price').textContent = money(product.price)
  document.getElementById('quick-view-product').value = product.id
  dialog.hidden = false
  backdrop.hidden = false
  closeButton.focus()
}

function close() {
  dialog.hidden = true
  backdrop.hidden = true
  if (!hasBug(data, 'modal-no-focus-return')) opener?.focus()
  else document.activeElement?.blur()
}

dialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    close()
    return
  }
  if (event.key === 'Tab' && hasBug(data, 'modal-tab-stuck')) {
    event.preventDefault()
    return
  }
  if (event.key !== 'Tab' || hasBug(data, 'modal-no-trap')) return
  const items = focusable()
  const first = items[0]
  const last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

closeButton.addEventListener('click', close)
backdrop.addEventListener('click', close)

for (const button of document.querySelectorAll('[data-quick-view]')) {
  const product = products.find((p) => p.id === button.dataset.quickView)
  button.hidden = false
  button.addEventListener('click', () => open(product, button))
}
