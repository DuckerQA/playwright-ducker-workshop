import { hideBugs } from '../bugs.ts'
import type { User } from '../data.ts'
import { internalCredentials } from '../data.ts'
import { esc, layout, type ViewContext } from './layout.ts'

const ROLES = ['user', 'editor', 'admin'] as const

export function usersPage(ctx: ViewContext, users: User[], { q = '', status = '' } = {}) {
  const canEdit = ctx.user?.role === 'admin'
  const rows = users
    .map((u) => {
      const actions = canEdit
        ? `
            <form method="post" action="/admin/users/${u.id}/role" class="inline-form">
              <label class="visually-hidden" for="role-${u.id}">Role for ${esc(u.email)}</label>
              <select id="role-${u.id}" name="role">${ROLES.map((r) => `<option${r === u.role ? ' selected' : ''}>${r}</option>`).join('')}</select>
              <button type="submit">Save role</button>
            </form>
            <form method="post" action="/admin/users/${u.id}/delete" class="inline-form">
              <button type="submit" data-testid="delete-btn">Delete</button>
            </form>`
        : ''
      return `
        <tr data-testid="user-row-${u.id}">
          <th scope="row">${esc(u.name)}</th>
          <td>${esc(u.email)}</td>
          <td data-testid="role-cell" data-role="${u.role}">${u.role}</td>
          <td><span class="badge-status" data-testid="status-badge">${u.status === 'active' ? 'Active' : 'Inactive'}</span></td>
          <td><a href="/admin/users/${u.id}">View<span class="visually-hidden"> ${esc(u.name)}</span></a>${actions}</td>
        </tr>`
    })
    .join('')
  return layout(
    ctx,
    'Users',
    `    <h1>Users</h1>
    <form method="get" action="/admin/users" role="search" class="inline-form">
      <label for="q">Filter users</label>
      <input id="q" name="q" type="search" value="${esc(q)}">
      <button type="submit">Filter</button>
    </form>
    <p role="status" class="status">${esc(status)}</p>
    <table>
      <caption class="visually-hidden">Users</caption>
      <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
      <tbody>${rows}
      </tbody>
    </table>
    ${users.length ? '' : '<p>No users match the filter.</p>'}`,
  )
}

export function userDetailPage(ctx: ViewContext, user: User) {
  return layout(
    ctx,
    user.name,
    `    <h1>${esc(user.name)}</h1>
    <dl>
      <dt>Email</dt><dd>${esc(user.email)}</dd>
      <dt>Role</dt><dd>${user.role}</dd>
      <dt>Status</dt><dd>${user.status}</dd>
      <dt>Member since</dt><dd>${user.createdAt}</dd>
    </dl>
    <p><a href="/admin/users">Back to users</a></p>`,
  )
}

export function internalStatusPage(ctx: ViewContext, uptimeSeconds: number) {
  return layout(
    ctx,
    'Internal status',
    `    <h1>Internal status</h1>
    <p>Signed in as ${internalCredentials.username}. Uptime: ${uptimeSeconds}s. Seeded bugs: ${hideBugs ? 'hidden' : [...ctx.bugs].join(', ') || 'none'}.</p>`,
  )
}
