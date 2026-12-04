// Flash sale: a new sale starts every day at midnight UTC. Shows the time left as HH:MM:SS.
// A block of its own: classic scripts share one global scope with deals.js
{
  const config = JSON.parse(document.getElementById('page-config').textContent)
  const timer = document.getElementById('sale-timer')
  const pad = (n) => String(n).padStart(2, '0')

  function nextMidnight(now) {
    // Seeded bug: local midnight, so the end moves with the shopper's time zone
    if (hasBug(config, 'sale-local-midnight')) {
      const local = new Date(now)
      local.setHours(24, 0, 0, 0)
      return local.getTime()
    }
    const d = new Date(now)
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)
  }

  function tick() {
    const now = Date.now()
    // At midnight exactly the next sale is 24 h away: show 00:00:00, not 24:00:00
    const seconds = Math.floor((nextMidnight(now) - now) / 1000) % 86_400
    timer.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
  }

  tick()
  document.getElementById('flash-sale').hidden = false
  setInterval(tick, 1000)
}
