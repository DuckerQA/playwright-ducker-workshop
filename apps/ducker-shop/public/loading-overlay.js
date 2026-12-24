// Shows the veil over the deals while they load: it follows aria-busy, which deals.js keeps up to date.
{
  const list = document.getElementById('deals-list')
  const overlay = document.getElementById('loading-overlay')
  const sync = () => {
    overlay.hidden = list.getAttribute('aria-busy') !== 'true'
  }
  sync()
  new MutationObserver(sync).observe(list, { attributes: true, attributeFilter: ['aria-busy'] })
}
