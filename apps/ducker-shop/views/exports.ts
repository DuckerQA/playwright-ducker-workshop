import type { User } from '../data.ts'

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
