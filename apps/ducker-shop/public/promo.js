// Swaps the promo bar's default text for today's offer once it arrives
{
  const bar = document.getElementById('promo-bar')
  fetch('/api/promo')
    .then((response) => (response.ok ? response.json() : null))
    .then((promo) => {
      if (promo?.text) bar.textContent = promo.text
    })
    .catch(() => {})
}
