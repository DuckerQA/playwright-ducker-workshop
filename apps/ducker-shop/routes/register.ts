import { Router } from 'express'
import { field, requirePage, setSessionCookie, userOf, view } from '../http.ts'
import { createSession, createUser, emailTaken, validateUser } from '../store.ts'
import { registerPage, welcomePage } from '../views/register.ts'

export const registerPages = Router()

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

registerPages.get('/register', (req, res) => {
  res.send(registerPage(view(req)))
})

registerPages.post('/register', (req, res) => {
  const email = text(field(req, 'email'))
  const name = text(field(req, 'name'))
  const input = { email, name, password: field(req, 'password'), role: 'user' }
  const errors = validateUser(input, false)
  if (!errors.length && emailTaken(email))
    errors.push({ field: 'email', message: 'An account with this email already exists' })
  if (errors.length) {
    res.status(400).send(registerPage(view(req), { errors, email, name }))
    return
  }
  const user = createUser(input)
  setSessionCookie(res, createSession(user).token)
  res.redirect(303, '/welcome')
})

registerPages.get('/welcome', requirePage(), (req, res) => {
  res.send(welcomePage(view(req), userOf(res)))
})
