import type { User } from '../data.ts'
import { translator, type Translate } from '../i18n.ts'

// The account page passes its ctx.tr; without it the panel renders in English
export function exportsPanel(user: User, tr: Translate = translator('en')) {
  const premium = user.plan === 'premium'
  return `<section aria-labelledby="exports-title">
      <h2 id="exports-title">${tr('Exports')}</h2>
      <p>${tr('Plan:')} <strong data-testid="plan">${tr(user.plan)}</strong></p>
      <div class="inline-form">
        <button type="button" data-export="csv">${tr('Export CSV')}</button>
        <button type="button" data-export="pdf"${premium ? '' : ' disabled aria-describedby="pdf-note"'}>${tr('Export PDF')}</button>
      </div>
      ${premium ? '' : `<p id="pdf-note">${tr('PDF export is a Premium feature.')}</p>`}
      <p role="status" id="export-status"></p>
      <ul id="export-downloads" aria-label="${tr('Downloads')}"></ul>
    </section>
    <script src="/exports.js" defer></script>`
}
