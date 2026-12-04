// Store finder: asks for the location, then lists pickup points by distance.
// If location access is denied or fails, the city picker stays the way to go.
const config = JSON.parse(document.getElementById('pickup-config').textContent)
const has = (bug) => hasBug(config, bug)
const button = document.getElementById('locate')
const statusEl = document.getElementById('pickup-status')
const list = document.getElementById('pickup-list')

function render(points) {
  list.replaceChildren(
    ...points.map((p) => {
      const item = document.createElement('li')
      item.dataset.point = p.id
      const name = document.createElement('strong')
      name.textContent = p.name
      const distance = document.createElement('span')
      distance.className = 'distance'
      distance.textContent = `${p.distanceKm} km`
      item.append(name, ' ', distance)
      return item
    }),
  )
}

async function showNearest({ coords }) {
  const [lat, lng] = has('geo-swapped') ? [coords.longitude, coords.latitude] : [coords.latitude, coords.longitude]
  const response = await fetch(`/api/pickup-points?lat=${lat}&lng=${lng}`).catch(() => null)
  button.removeAttribute('aria-disabled')
  if (!response?.ok) {
    statusEl.textContent = 'Could not load pickup points. Please try again.'
    return
  }
  render(await response.json())
  statusEl.textContent = 'Nearest to your location'
}

function locationFailed() {
  button.removeAttribute('aria-disabled')
  statusEl.textContent = 'Location is not available. Pick your city instead.'
  document.getElementById('city').focus()
}

button.hidden = false
// While locating, the button stays focusable (aria-disabled): disabling a focused button drops focus to <body>
button.addEventListener('click', () => {
  if (button.getAttribute('aria-disabled') === 'true') return
  button.setAttribute('aria-disabled', 'true')
  statusEl.textContent = 'Finding your location…'
  // Seeded bug: no error callback, so a denied permission leaves the spinner text forever
  navigator.geolocation.getCurrentPosition(
    (position) => void showNearest(position),
    has('geo-denied-hangs') ? undefined : locationFailed,
    { timeout: 10_000 },
  )
})
