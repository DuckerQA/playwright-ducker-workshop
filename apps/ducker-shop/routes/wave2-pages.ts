import { Router } from 'express'
import { bugs } from '../bugs.ts'
import { salaryBands } from '../data.ts'
import { field, requirePage, setSessionCookie, userOf, view } from '../http.ts'
import { createSession, createUser, emailTaken, validateUser } from '../store.ts'
import { dealsPage, registerPage, salaryNotFound, salaryPage, welcomePage } from '../views/wave2.ts'

export const wave2Pages = Router()

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

wave2Pages.get('/deals', (req, res) => {
  // A different origin for the "third-party" widget: localhost <-> 127.0.0.1 on the same port
  const host = req.hostname === '127.0.0.1' ? 'localhost' : '127.0.0.1'
  res.send(dealsPage(view(req), `${req.protocol}://${host}:${req.socket.localPort}`))
})

// The third-party chat widget: slow, and outside our control
wave2Pages.get('/thirdparty/chat.js', (_req, res) => {
  setTimeout(() => {
    res.type('application/javascript').send(`window.DuckChat = {
  init() {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'chat-button'
    button.textContent = 'Chat with us'
    document.body.append(button)
  },
}
window.DuckChat.init()`)
  }, 1500)
})

wave2Pages.get('/careers/salary/:country/:role', (req, res) => {
  const band = salaryBands.find(
    (b) => b.country === req.params.country.toUpperCase() && b.role === req.params.role.toUpperCase(),
  )
  if (!band) {
    res.status(404).send(salaryNotFound(view(req)))
    return
  }
  const shown =
    bugs.has('salary-wrong-currency') && band.country === 'DE' ? { ...band, currency: 'USD' as const } : band
  res.send(salaryPage(view(req), shown))
})

wave2Pages.get('/register', (req, res) => {
  res.send(registerPage(view(req)))
})

wave2Pages.post('/register', (req, res) => {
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

wave2Pages.get('/welcome', requirePage(), (req, res) => {
  res.send(welcomePage(view(req), userOf(res)))
})
