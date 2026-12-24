import { clientBugs } from '../bugs.ts'
import type { Currency, JobRole } from '../data.ts'
import { translateText } from '../i18n.ts'
import { layout, messagePage, type ViewContext } from './layout.ts'

export function salaryPage(
  ctx: ViewContext,
  band: { country: string; role: JobRole; currency: Currency; min: number; max: number },
) {
  const { tr } = ctx
  // ENGINEER -> Engineer, then into the page's language
  const role = translateText(ctx.lang, `${band.role[0]}${band.role.slice(1).toLowerCase()}`)
  return layout(
    ctx,
    tr('Salary band'),
    `    <h1>${tr('{role} salary in {country}', { role, country: band.country })}</h1>
    <dl data-testid="salary-${band.currency.toLowerCase()}">
      <dt>${tr('Minimum')}</dt><dd data-testid="salary-min">${band.min}</dd>
      <dt>${tr('Maximum')}</dt><dd data-testid="salary-max">${band.max}</dd>
      <dt>${tr('Currency')}</dt><dd data-testid="currency">${band.currency}</dd>
    </dl>`,
  )
}

// The table is filled by careers.js from GET /api/salary-bands; without JS the <noscript> text shows
export function careersPage(ctx: ViewContext) {
  const { tr } = ctx
  return layout(
    ctx,
    tr('Careers'),
    `    <h1>${tr('Careers')}</h1>
    <table class="bands-table">
      <caption>${tr('Salary bands')}</caption>
      <thead><tr><th scope="col">${tr('Role')}</th><th scope="col">${tr('Country')}</th><th scope="col">${tr('Minimum')}</th><th scope="col">${tr('Maximum')}</th><th scope="col">${tr('Currency')}</th></tr></thead>
      <tbody id="bands-body"></tbody>
    </table>
    <noscript><p>${tr('Salary bands need JavaScript. Ask us at {email}.', { email: 'careers@ducker.shop' })}</p></noscript>
    <!-- Empty at load: announce.js re-inserts a status that is already in the HTML, which would overwrite careers.js -->
    <p id="bands-status" role="status"></p>`,
    `<script id="careers-bugs" type="application/json">${JSON.stringify(clientBugs([...ctx.bugs].filter((b) => b === 'salary-bands-drops-last')))}</script>
  <script src="/careers.js" defer></script>`,
  )
}

export const salaryNotFound = (ctx: ViewContext) =>
  messagePage(ctx, 'No salary band', 'We are not hiring for that role there yet.')
