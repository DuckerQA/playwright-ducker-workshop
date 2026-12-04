import { clientBugs } from '../bugs.ts'
import { mapTiles, pickupPoints } from '../data.ts'
import { esc, layout, type ViewContext } from './layout.ts'

export interface PickupResult {
  from: string
  points: { id: string; name: string; city: string; distanceKm: number }[]
}

export const pickupList = (points: PickupResult['points']) =>
  points
    .map(
      (p) =>
        `<li data-point="${p.id}"><strong>${esc(p.name)}</strong> <span class="distance">${p.distanceKm} km</span></li>`,
    )
    .join('')

export function pickupPage(ctx: ViewContext, result?: PickupResult) {
  const config = JSON.stringify({
    ...clientBugs([...ctx.bugs].filter((b) => b.startsWith('geo-') || b.startsWith('map-'))),
    tiles: mapTiles,
    points: pickupPoints,
  })
  return layout(
    ctx,
    'Pickup points',
    `    <h1>Find a pickup point</h1>
    <p class="lede">Collect your ducks in person. We sort the pickup points by distance from you.</p>
    <div class="pickup-tools">
      <button type="button" id="locate" hidden>Use my location</button>
      <form method="get" action="/pickup" class="inline-form">
        <label for="city">Or pick a city</label>
        <select id="city" name="city">
          ${pickupPoints.map((p) => `<option value="${p.id}"${result?.from === p.city ? ' selected' : ''}>${esc(p.city)}</option>`).join('')}
        </select>
        <button type="submit" class="secondary">Show nearest</button>
      </form>
    </div>
    <div class="pickup-layout">
      <div id="pickup-map" class="pickup-map" role="region" aria-label="Map of pickup points" hidden></div>
      <section id="pickup-details" class="pickup-details" aria-label="Selected pickup point" hidden>
        <h2 id="pickup-details-title"></h2>
        <p id="pickup-details-address"></p>
        <p id="pickup-details-hours"></p>
      </section>
    </div>
    <p role="status" id="pickup-status" class="status">${result ? `Nearest to ${esc(result.from)}` : ''}</p>
    <ol id="pickup-list" class="pickup-list" aria-label="Pickup points">${result ? pickupList(result.points) : ''}</ol>
    <script id="pickup-config" type="application/json">${config}</script>`,
    `<script src="/vendor/leaflet/leaflet.js" defer></script>
  <script src="/pickup.js" defer></script>`,
    '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css">',
  )
}
