// Wishlist kept in the browser (IndexedDB), no account needed. Logging out clears it (Clear-Site-Data).
{
  const open = () =>
    new Promise((resolve, reject) => {
      const request = indexedDB.open('ducker', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('wishlist', { keyPath: 'id' })
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  const run = async (mode, action) => {
    const db = await open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wishlist', mode)
      const request = action(tx.objectStore('wishlist'))
      tx.oncomplete = () => resolve(request.result)
      tx.onerror = () => reject(tx.error)
    })
  }
  const wishlist = {
    all: () => run('readonly', (store) => store.getAll()),
    has: async (id) => Boolean(await run('readonly', (store) => store.get(id))),
    add: (item) => run('readwrite', (store) => store.put(item)),
    remove: (id) => run('readwrite', (store) => store.delete(id)),
  }

  // Product page: a toggle button
  const button = document.getElementById('wishlist-toggle')
  if (button) {
    const product = JSON.parse(button.dataset.product)
    // The name stays "Save to wishlist"; aria-pressed (and the styling) says whether it is saved
    const show = (saved) => button.setAttribute('aria-pressed', String(saved))
    void wishlist.has(product.id).then((saved) => {
      show(saved)
      button.hidden = false
    })
    button.addEventListener('click', async () => {
      const saved = button.getAttribute('aria-pressed') === 'true'
      await (saved ? wishlist.remove(product.id) : wishlist.add({ ...product, addedAt: new Date().toISOString() }))
      show(!saved)
    })
  }

  // Wishlist page: the list. Polish needs three forms (1 kaczka, 2 kaczki, 5 kaczek); "few" never happens in English
  const countKey = (n) => {
    const form = new Intl.PluralRules(document.documentElement.lang).select(n)
    return form === 'one' ? '{n} saved duck' : form === 'few' ? '{n} saved ducks (few)' : '{n} saved ducks'
  }
  const list = document.getElementById('wishlist-items')
  if (list) {
    void wishlist.all().then((items) => {
      document.getElementById('wishlist-fallback').hidden = true
      document.getElementById('wishlist-status').textContent = items.length
        ? tr(countKey(items.length), { n: items.length })
        : tr('Your wishlist is empty')
      list.replaceChildren(
        ...items.map((item) => {
          const li = document.createElement('li')
          const link = document.createElement('a')
          link.href = `/products/${item.id}`
          link.textContent = item.name
          li.append(link, ` $${item.price.toFixed(2)}`)
          return li
        }),
      )
    })
  }
}
