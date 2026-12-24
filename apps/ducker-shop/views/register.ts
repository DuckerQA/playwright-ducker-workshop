import type { User } from '../data.ts'
import { translateText } from '../i18n.ts'
import { esc, fieldErrors, layout, type ViewContext } from './layout.ts'

export function registerPage(
  ctx: ViewContext,
  { errors = [] as { field: string; message: string }[], email = '', name = '' } = {},
) {
  // Seeded bug: errors shown only as a red border
  const colorOnly = ctx.bugs.has('error-color-only')
  // Seeded bug: the messages are there for screen readers only (visually hidden)
  const srOnly = ctx.bugs.has('error-sr-only') ? ' visually-hidden' : ''
  const field = (id: string, label: string, type: string, value: string, autocomplete: string) => {
    const error = errors.find((e) => e.field === id)
    const message =
      error && !colorOnly
        ? `<p id="${id}-error" class="field-error${srOnly}">${esc(translateText(ctx.lang, error.message))}</p>`
        : ''
    const aria = error ? ` aria-invalid="true"${colorOnly ? '' : ` aria-describedby="${id}-error"`}` : ''
    // Seeded bugs: the name label emptied in favour of a placeholder; a positive tabindex on the password
    const placeholderOnly = id === 'name' && ctx.bugs.has('register-placeholder-only')
    const extra =
      (placeholderOnly ? ` placeholder="${label}"` : '') +
      (id === 'password' && ctx.bugs.has('register-tabindex') ? ' tabindex="1"' : '')
    return `<div class="field${error ? ' has-error' : ''}"><label for="${id}">${placeholderOnly ? '' : label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${autocomplete}" value="${esc(value)}" required${aria}${extra}>${message}</div>`
  }
  return layout(
    ctx,
    ctx.tr('Create account'),
    `    <h1>${ctx.tr('Create account')}</h1>
    <form method="post" action="/register" class="stack-form" novalidate>
      ${colorOnly ? '' : srOnly ? `<div class="visually-hidden">${fieldErrors(ctx, errors)}</div>` : fieldErrors(ctx, errors)}
      ${field('email', ctx.tr('Email'), 'email', email, 'email')}
      ${field('name', ctx.tr('Full name'), 'text', name, 'name')}
      ${field('password', ctx.tr('Password'), 'password', '', 'new-password')}
      <button type="submit">${ctx.tr('Create account')}</button>
    </form>`,
  )
}

export const welcomePage = (ctx: ViewContext, user: User) =>
  layout(
    ctx,
    ctx.tr('Welcome'),
    `    <h1>${ctx.tr('Welcome, {name}', { name: esc(user.name) })}</h1>\n    <p><a href="/">${ctx.tr('Start shopping')}</a></p>`,
  )
