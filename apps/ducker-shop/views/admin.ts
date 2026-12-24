import { bugs, hideBugs } from '../bugs.ts'
import type { User } from '../data.ts'
import { internalCredentials } from '../data.ts'
import { translateText } from '../i18n.ts'
import { esc, layout, type ViewContext } from './layout.ts'

const ROLES = ['user', 'editor', 'admin'] as const

// The route passes the status in English; the e-mail in "Role updated for ..." is data, not part of the phrase
const ROLE_UPDATED = 'Role updated for '

export function usersPage(ctx: ViewContext, users: User[], { q = '', status = '' } = {}) {
  const { tr } = ctx
  const canEdit = ctx.user?.role === 'admin'
  // Seeded bug: editors get the Delete button too (the server still refuses them)
  const canSeeDelete = canEdit || (ctx.user?.role === 'editor' && bugs.has('editor-sees-delete'))
  const rows = users
    .map((u) => {
      const roleForm = canEdit
        ? `
            <form method="post" action="/admin/users/${u.id}/role" class="inline-form">
              <label class="visually-hidden" for="role-${u.id}">${tr('Role for {email}', { email: esc(u.email) })}</label>
              <select id="role-${u.id}" name="role">${ROLES.map((r) => `<option${r === u.role ? ' selected' : ''}>${r}</option>`).join('')}</select>
              <button type="submit">${tr('Save role')}</button>
            </form>`
        : ''
      // Seeded bug: inactive users have no Delete button, so admins can't remove them from the table
      const deleteForm =
        canSeeDelete && !(u.status === 'inactive' && bugs.has('delete-missing-for-inactive'))
          ? `
            <form method="post" action="/admin/users/${u.id}/delete" class="inline-form">
              <button type="submit" data-testid="delete-btn">${tr('Delete')}</button>
            </form>`
          : ''
      const actions = roleForm + deleteForm
      return `
        <tr data-testid="user-row-${u.id}">
          <th scope="row">${esc(u.name)}</th>
          <td>${esc(u.email)}</td>
          <td data-testid="role-cell" data-role="${u.role}">${u.role}</td>
          <td><span class="badge-status" data-testid="status-badge">${u.status === 'active' ? tr('Active') : tr('Inactive')}</span></td>
          <td><a href="/admin/users/${u.id}">${tr('View')}<span class="visually-hidden"> ${esc(u.name)}</span></a>${actions}</td>
        </tr>`
    })
    .join('')
  return layout(
    ctx,
    tr('Users'),
    `    <h1>${tr('Users')}</h1>
    <form method="get" action="/admin/users" role="search" class="inline-form">
      <label for="q">${tr('Filter users')}</label>
      <input id="q" name="q" type="search" value="${esc(q)}">
      <button type="submit">${tr('Filter')}</button>
    </form>
    <p role="status" class="status">${status.startsWith(ROLE_UPDATED) ? tr('Role updated for {email}', { email: esc(status.slice(ROLE_UPDATED.length)) }) : esc(translateText(ctx.lang, status))}</p>
    <table>
      <caption class="visually-hidden">${tr('Users')}</caption>
      <thead><tr><th scope="col">${tr('Name')}</th><th scope="col">${tr('Email')}</th><th scope="col">${tr('Role')}</th><th scope="col">${tr('Status')}</th><th scope="col">${tr('Actions')}</th></tr></thead>
      <tbody>${rows}
      </tbody>
    </table>
    ${users.length ? '' : `<p>${tr('No users match the filter.')}</p>`}`,
  )
}

export function userDetailPage(ctx: ViewContext, user: User) {
  const { tr } = ctx
  return layout(
    ctx,
    user.name,
    `    <h1>${esc(user.name)}</h1>
    <dl>
      <dt>${tr('Email')}</dt><dd>${esc(user.email)}</dd>
      <dt>${tr('Role')}</dt><dd>${user.role}</dd>
      <dt>${tr('Status')}</dt><dd>${tr(user.status)}</dd>
      <dt>${tr('Member since')}</dt><dd>${user.createdAt}</dd>
    </dl>
    <p><a href="/admin/users">${tr('Back to users')}</a></p>`,
  )
}

export function internalStatusPage(ctx: ViewContext, uptimeSeconds: number) {
  return layout(
    ctx,
    ctx.tr('Internal status'),
    `    <h1>${ctx.tr('Internal status')}</h1>
    <p>${ctx.tr('Signed in as {username}. Uptime: {seconds}s. Seeded bugs: {bugs}.', {
      username: internalCredentials.username,
      seconds: uptimeSeconds,
      bugs: hideBugs ? ctx.tr('hidden') : [...ctx.bugs].join(', ') || ctx.tr('none'),
    })}</p>`,
  )
}
