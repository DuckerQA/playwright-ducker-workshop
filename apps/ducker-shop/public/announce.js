// A status message that is already in the HTML at load (after a no-JS form post and redirect) is usually not read
// out by screen readers. Put it back a moment after load, so the live region announces it.
for (const region of document.querySelectorAll('[role="status"]')) {
  const message = region.textContent
  if (!message.trim()) continue
  region.textContent = ''
  setTimeout(() => (region.textContent = message), 150)
}
