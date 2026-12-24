import { Router } from 'express'
import { bugs } from '../bugs.ts'
import type { User } from '../data.ts'
import { field, requirePage, userOf, view } from '../http.ts'
import { translateText } from '../i18n.ts'
import { esc, layout, type ViewContext } from '../views/layout.ts'

// The customer's own profile: the role is shown, the email is read-only, the display name can be changed
export const profilePages = Router()

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

function profilePage(ctx: ViewContext, user: User, { status = '', error = '' } = {}) {
  const { tr } = ctx
  const email = bugs.has('profile-email-is-name') ? user.name : user.email
  return layout(
    ctx,
    tr('Your profile'),
    `    <h1>${tr('Your profile')}</h1>
    <p role="status" class="status">${esc(translateText(ctx.lang, status))}</p>
    <div class="error" role="alert">${esc(translateText(ctx.lang, error))}</div>
    <p>${tr('Role: {role}', { role: `<span class="badge" data-testid="role-badge" data-role="${user.role}">${translateText(ctx.lang, user.role)}</span>` })}</p>
    <form method="post" action="/account/profile" class="stack-form">
      <div class="field"><label for="email">${tr('Email')}</label><input id="email" name="email" type="email" value="${esc(email)}" readonly aria-describedby="email-note"><p id="email-note" class="summary-note">${tr('Contact support to change your email.')}</p></div>
      <div class="field"><label for="name">${tr('Display name')}</label><input id="name" name="name" autocomplete="name" value="${esc(user.name)}" required></div>
      <button type="submit">${tr('Save profile')}</button>
    </form>`,
  )
}

profilePages.get('/account/profile', requirePage(), (req, res) => {
  res.send(profilePage(view(req), userOf(res), { status: req.query.saved ? 'Profile saved' : '' }))
})

profilePages.post('/account/profile', requirePage(), (req, res) => {
  const name = text(field(req, 'name'))
  if (!name) {
    res.status(400).send(profilePage(view(req), userOf(res), { error: 'Display name is required' }))
    return
  }
  userOf(res).name = name
  res.redirect(303, '/account/profile?saved=1')
})
