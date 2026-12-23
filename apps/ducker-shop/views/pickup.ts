import { clientBugs } from '../bugs.ts'
import { mapTiles, pickupPoints } from '../data.ts'
import { translateText } from '../i18n.ts'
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
  const { tr } = ctx
  // City names come from data.ts in English; the point names and addresses are not translated
  const city = (name: string) => esc(translateText(ctx.lang, name))
  const config = JSON.stringify({
    ...clientBugs([...ctx.bugs].filter((b) => b.startsWith('geo-') || b.startsWith('map-'))),
    tiles: mapTiles,
    points: pickupPoints,
  })
  return layout(
    ctx,
    tr('Pickup points'),
    `    <h1>${tr('Find a pickup point')}</h1>
    <p class="lede">${tr('Collect your ducks in person. We sort the pickup points by distance from you.')}</p>
    <div class="pickup-tools">
      <button type="button" id="locate" hidden>${tr('Use my location')}</button>
      <form method="get" action="/pickup" class="inline-form">
        <label for="city">${tr('Or pick a city')}</label>
        <select id="city" name="city">
          ${pickupPoints.map((p) => `<option value="${p.id}"${result?.from === p.city ? ' selected' : ''}>${city(p.city)}</option>`).join('')}
        </select>
        <button type="submit" class="secondary">${tr('Show nearest')}</button>
      </form>
    </div>
    <div class="pickup-layout">
      <svg class="map-filters" aria-hidden="true" focusable="false" width="0" height="0">
        <!-- Pond duotone for the OSM tiles: land and roads in paper and ink, water (bluer than it is red) in our water -->
        <filter id="pond-duotone" color-interpolation-filters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0 0 0 1 0" result="gray"/>
          <feComponentTransfer in="gray" result="land">
            <feFuncR type="table" tableValues="0.09 0.62 0.88 0.99"/>
            <feFuncG type="table" tableValues="0.08 0.58 0.85 0.97"/>
            <feFuncB type="table" tableValues="0.06 0.5 0.78 0.91"/>
          </feComponentTransfer>
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 0 8 0 -0.6" result="water-mask"/>
          <feFlood flood-color="#bfe1f4"/>
          <feComposite in2="water-mask" operator="in" result="water"/>
          <feMerge><feMergeNode in="land"/><feMergeNode in="water"/></feMerge>
        </filter>
      </svg>
      <div id="pickup-map" class="pickup-map" role="region" aria-label="${tr('Map of pickup points')}" hidden></div>
      <section id="pickup-details" class="pickup-details" aria-label="${tr('Selected pickup point')}" hidden>
        <h2 id="pickup-details-title"></h2>
        <p id="pickup-details-address"></p>
        <p id="pickup-details-hours"></p>
      </section>
    </div>
    <p role="status" id="pickup-status" class="status">${result ? tr('Nearest to {city}', { city: city(result.from) }) : ''}</p>
    <p id="delivery-estimate" data-testid="delivery-estimate" hidden></p>
    <ol id="pickup-list" class="pickup-list" aria-label="${tr('Pickup points')}">${result ? pickupList(result.points) : ''}</ol>
    <script id="pickup-config" type="application/json">${config}</script>`,
    `<script src="/vendor/leaflet/leaflet.js" defer></script>
  <script src="/pickup.js" defer></script>`,
    '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css">',
  )
}
