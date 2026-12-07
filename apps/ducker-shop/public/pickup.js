// Store finder: a list of pickup points and a map of them. "Use my location" sorts the list by distance.
// If location access is denied or fails, the city picker stays the way to go. Without JS the page is the
// server-rendered list and city picker only.
const config = JSON.parse(document.getElementById('pickup-config').textContent)
const has = (bug) => hasBug(config, bug)
const button = document.getElementById('locate')
const statusEl = document.getElementById('pickup-status')
const list = document.getElementById('pickup-list')
const details = document.getElementById('pickup-details')
const pointById = new Map(config.points.map((p) => [p.id, p]))

// --- Map ---
L.Icon.Default.imagePath = '/vendor/leaflet/images/'
const mapEl = document.getElementById('pickup-map')
mapEl.hidden = false
const map = L.map(mapEl, { scrollWheelZoom: false })
L.tileLayer(config.tiles, {
  maxZoom: 18,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map)
map.fitBounds(
  config.points.map((p) => [p.lat, p.lng]),
  { padding: [24, 24] },
)

config.points.forEach((point, index) => {
  // Leaflet markers are keyboard-focusable; alt and title give them the point's name
  const marker = L.marker([point.lat, point.lng], { title: point.name, alt: point.name, keyboard: true }).addTo(map)
  // Seeded bug: the handler reads the neighbour in the list
  const target = has('map-marker-off-by-one') ? config.points[(index + 1) % config.points.length] : point
  marker.on('click', () => select(target.id))
  // Leaflet 1.9 only opens a bound popup on Enter; it never fires 'click' from the keyboard. A pin is a button
  // (role="button"), so Enter and Space must choose it (WCAG 2.1.1).
  marker.on('keypress', ({ originalEvent }) => {
    if (originalEvent.key !== 'Enter' && originalEvent.key !== ' ') return
    originalEvent.preventDefault()
    select(target.id)
  })
})
let youAreHere = null

// --- Selection (from a pin or from the list) ---
function select(id) {
  const point = pointById.get(id)
  document.getElementById('pickup-details-title').textContent = point.name
  document.getElementById('pickup-details-address').textContent = `${point.address}, ${point.city}`
  document.getElementById('pickup-details-hours').textContent = point.hours
  details.hidden = false
  for (const choose of list.querySelectorAll('button[data-point]')) {
    choose.setAttribute('aria-pressed', String(choose.dataset.point === id))
  }
  map.setView([point.lat, point.lng], 12)
}

// --- List ---
function render(points) {
  list.replaceChildren(
    ...points.map((p) => {
      const item = document.createElement('li')
      item.dataset.point = p.id
      const choose = document.createElement('button')
      choose.type = 'button'
      choose.className = 'link'
      choose.dataset.point = p.id
      choose.setAttribute('aria-pressed', 'false')
      choose.textContent = p.name
      choose.addEventListener('click', () => select(p.id))
      item.append(choose)
      if (p.distanceKm !== undefined) {
        const distance = document.createElement('span')
        distance.className = 'distance'
        distance.textContent = `${p.distanceKm} km`
        item.append(' ', distance)
      }
      return item
    }),
  )
}

// The server already rendered a list for a chosen city (no-JS form): keep its order and distances
const serverList = [...list.querySelectorAll('li[data-point]')].map((li) => ({
  ...pointById.get(li.dataset.point),
  distanceKm: Number(li.querySelector('.distance').textContent.replace(' km', '')),
}))
render(serverList.length ? serverList : config.points)

// --- My location ---
async function showNearest({ coords }) {
  const [lat, lng] = has('geo-swapped') ? [coords.longitude, coords.latitude] : [coords.latitude, coords.longitude]
  const response = await fetch(`/api/pickup-points?lat=${lat}&lng=${lng}`).catch(() => null)
  button.removeAttribute('aria-disabled')
  if (!response?.ok) {
    statusEl.textContent = 'Could not load pickup points. Please try again.'
    return
  }
  const points = await response.json()
  render(points)
  youAreHere?.remove()
  youAreHere = L.circleMarker([coords.latitude, coords.longitude], { radius: 8, color: '#2156d9' })
    .bindTooltip('You are here')
    .addTo(map)
  map.fitBounds(
    [
      [coords.latitude, coords.longitude],
      [points[0].lat, points[0].lng],
    ],
    { padding: [48, 48], maxZoom: 12 },
  )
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
