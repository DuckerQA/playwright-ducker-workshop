import { esc, layout, type ViewContext } from './layout.ts'

interface LoginOptions {
  error?: string
  email?: string
  notice?: string
  next?: string
}

export function loginPage(ctx: ViewContext, { error, email = '', notice, next }: LoginOptions = {}) {
  const field = (id: string, label: string, type: string, value = '', autocomplete = '') => {
    const labelTag = ctx.bugs.has('label-missing') ? '' : `<label for="${id}">${label}</label>`
    const describedBy = error ? ' aria-describedby="login-error" aria-invalid="true"' : ''
    return `
      <div class="field">
        ${labelTag}
        <input id="${id}" name="${id}" type="${type}" value="${esc(value)}" placeholder="${label}" autocomplete="${autocomplete}" required${describedBy}>
      </div>`
  }
  const errorBox =
    error && !ctx.bugs.has('login-no-error') ? `<p id="login-error" class="error" role="alert">${esc(error)}</p>` : ''
  const noticeBox = notice ? `<p class="notice" role="status">${esc(notice)}</p>` : ''
  const nextField = next ? `<input type="hidden" name="next" value="${esc(next)}">` : ''
  return layout(
    ctx,
    'Log in',
    `    <h1>Log in</h1>
    ${noticeBox}
    <form method="post" action="/login" class="stack-form" novalidate>
      ${errorBox}${nextField}${field('email', 'Email', 'email', email, 'username')}${field('password', 'Password', 'password', '', 'current-password')}
      <button type="submit">Log in</button>
    </form>`,
  )
}

export function totpPage(ctx: ViewContext, pendingToken: string, error?: string, next?: string) {
  const describedBy = error ? ' aria-describedby="totp-error" aria-invalid="true"' : ''
  return layout(
    ctx,
    'Two-factor authentication',
    `    <h1>Two-factor authentication</h1>
    <p>Enter the 6-digit code from your authenticator app.</p>
    <form method="post" action="/login/verify" class="stack-form" novalidate>
      ${error ? `<p id="totp-error" class="error" role="alert">${esc(error)}</p>` : ''}
      <input type="hidden" name="pendingToken" value="${esc(pendingToken)}">
      ${next ? `<input type="hidden" name="next" value="${esc(next)}">` : ''}
      <div class="field">
        <label for="code">Verification code</label>
        <input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" placeholder="Enter code" required${describedBy}>
      </div>
      <button type="submit">Verify</button>
    </form>`,
  )
}
