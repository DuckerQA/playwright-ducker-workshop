import { clientBugs } from '../bugs.ts'
import type { Currency, JobRole, User } from '../data.ts'
import { esc, fieldErrors, layout, messagePage, type ViewContext } from './layout.ts'

export function dealsPage(ctx: ViewContext, thirdPartyOrigin: string) {
  const config = JSON.stringify(clientBugs(ctx.bugs))
  return layout(
    ctx,
    'Deals',
    `    <h1>Deals of the week</h1>
    <div class="toolbar">
      <label for="deal-search">Search deals</label>
      <input id="deal-search" type="search" autocomplete="off">
      <button type="button" id="refresh-deals">Refresh deals</button>
    </div>
    <p role="status" id="deals-status" class="status"></p>
    <div id="deals-error" class="error" role="alert" hidden>
      <p>Something went wrong while loading deals.</p>
      <button type="button" id="retry-deals">Try again</button>
    </div>
    <div id="offline-banner" class="notice" data-testid="offline-banner" role="alert" hidden>You are offline. Check your connection.</div>
    <section id="deals-list" class="product-grid" aria-label="Deals"></section>
    <aside id="duck-of-the-day" aria-label="Duck of the day"></aside>
    <aside id="promo" class="notice" aria-label="Promotion" tabindex="-1" hidden>Free standard shipping from $50.</aside>
    <p id="js-fallback">The deals page needs JavaScript. See <a href="/">all products</a>.</p>`,
    `<script id="page-config" type="application/json">${config}</script>
  <script src="/bug-flags.js" defer></script>
  <script src="/deals.js" defer></script>
  <script src="${thirdPartyOrigin}/thirdparty/chat.js" async></script>`,
  )
}

export function salaryPage(
  ctx: ViewContext,
  band: { country: string; role: JobRole; currency: Currency; min: number; max: number },
) {
  return layout(
    ctx,
    'Salary band',
    `    <h1>${band.role[0]}${band.role.slice(1).toLowerCase()} salary in ${band.country}</h1>
    <dl data-testid="salary-band">
      <dt>Minimum</dt><dd data-testid="salary-min">${band.min}</dd>
      <dt>Maximum</dt><dd data-testid="salary-max">${band.max}</dd>
      <dt>Currency</dt><dd data-testid="currency">${band.currency}</dd>
    </dl>`,
  )
}

export const salaryNotFound = (ctx: ViewContext) =>
  messagePage(ctx, 'No salary band', 'We are not hiring for that role there yet.')

export function registerPage(
  ctx: ViewContext,
  { errors = [] as { field: string; message: string }[], email = '', name = '' } = {},
) {
  // Seeded bug: errors shown only as a red border
  const colorOnly = ctx.bugs.has('error-color-only')
  const field = (id: string, label: string, type: string, value: string, autocomplete: string) => {
    const error = errors.find((e) => e.field === id)
    const message = error && !colorOnly ? `<p id="${id}-error" class="field-error">${esc(error.message)}</p>` : ''
    const aria = error ? ` aria-invalid="true"${colorOnly ? '' : ` aria-describedby="${id}-error"`}` : ''
    return `<div class="field${error ? ' has-error' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${autocomplete}" value="${esc(value)}" required${aria}>${message}</div>`
  }
  return layout(
    ctx,
    'Create account',
    `    <h1>Create account</h1>
    <form method="post" action="/register" class="stack-form" novalidate>
      ${colorOnly ? '' : fieldErrors(errors)}
      ${field('email', 'Email', 'email', email, 'email')}
      ${field('name', 'Full name', 'text', name, 'name')}
      ${field('password', 'Password', 'password', '', 'new-password')}
      <button type="submit">Create account</button>
    </form>`,
  )
}

export const welcomePage = (ctx: ViewContext, user: User) =>
  layout(ctx, 'Welcome', `    <h1>Welcome, ${esc(user.name)}</h1>\n    <p><a href="/">Start shopping</a></p>`)

export function exportsPanel(user: User) {
  const premium = user.plan === 'premium'
  return `<section aria-labelledby="exports-title">
      <h2 id="exports-title">Exports</h2>
      <p>Plan: <strong data-testid="plan">${user.plan}</strong></p>
      <div class="inline-form">
        <button type="button" data-export="csv">Export CSV</button>
        <button type="button" data-export="pdf"${premium ? '' : ' disabled aria-describedby="pdf-note"'}>Export PDF</button>
      </div>
      ${premium ? '' : '<p id="pdf-note">PDF export is a Premium feature.</p>'}
      <p role="status" id="export-status"></p>
      <ul id="export-downloads" aria-label="Downloads"></ul>
    </section>
    <script src="/exports.js" defer></script>`
}
