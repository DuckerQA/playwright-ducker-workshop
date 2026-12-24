// Swaps the promo bar's default text for today's offer once it arrives (the API sends English, tr translates it)
{
  const bar = document.getElementById('promo-bar')
  fetch('/api/promo')
    .then((response) => (response.ok ? response.json() : null))
    .then((promo) => {
      if (promo?.text) bar.textContent = tr(promo.text)
    })
    .catch(() => {})
}
