import { translateText } from '../i18n.ts'
import { esc, layout, type ViewContext } from './layout.ts'

interface LoginOptions {
  error?: string
  email?: string
  notice?: string
  next?: string
}

export function loginPage(ctx: ViewContext, { error, email = '', notice, next }: LoginOptions = {}) {
  const { tr } = ctx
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
    error && !ctx.bugs.has('login-no-error')
      ? `<p id="login-error" class="error" role="alert">${esc(translateText(ctx.lang, error))}</p>`
      : ''
  const noticeBox = notice ? `<p class="notice" role="status">${esc(translateText(ctx.lang, notice))}</p>` : ''
  const nextField = next ? `<input type="hidden" name="next" value="${esc(next)}">` : ''
  return layout(
    ctx,
    tr('Log in'),
    `    <h1>${tr('Log in')}</h1>
    ${noticeBox}
    <form method="post" action="/login" class="stack-form" novalidate>
      ${errorBox}${nextField}${field('email', tr('Email'), 'email', email, 'username')}${field('password', tr('Password'), 'password', '', 'current-password')}
      <button type="submit">${tr('Log in')}</button>
    </form>`,
  )
}

export function totpPage(ctx: ViewContext, pendingToken: string, error?: string, next?: string) {
  const { tr } = ctx
  const describedBy = error ? ' aria-describedby="totp-error" aria-invalid="true"' : ''
  return layout(
    ctx,
    tr('Two-factor authentication'),
    `    <h1>${tr('Two-factor authentication')}</h1>
    <p>${tr('Enter the 6-digit code from your authenticator app.')}</p>
    <form method="post" action="/login/verify" class="stack-form" novalidate>
      ${error ? `<p id="totp-error" class="error" role="alert">${esc(translateText(ctx.lang, error))}</p>` : ''}
      <input type="hidden" name="pendingToken" value="${esc(pendingToken)}">
      ${next ? `<input type="hidden" name="next" value="${esc(next)}">` : ''}
      <div class="field">
        <label for="code">${tr('Verification code')}</label>
        <input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" placeholder="${tr('Enter code')}" required${describedBy}>
      </div>
      <button type="submit">${tr('Verify')}</button>
    </form>`,
  )
}
