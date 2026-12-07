import type { User } from '../data.ts'
import { esc, fieldErrors, layout, type ViewContext } from './layout.ts'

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
