// Ducker Lite: the access token lives in localStorage under "access_token"; every API call sends it as a Bearer token.
const statusEl = document.getElementById('lite-status')
const form = document.getElementById('lite-login')

async function show() {
  const token = localStorage.getItem('access_token')
  const response = token ? await fetch('/api/auth/me', { headers: { authorization: `Bearer ${token}` } }) : undefined
  if (!response?.ok) {
    statusEl.textContent = tr('Not signed in.')
    form.hidden = false
    return
  }
  const me = await response.json()
  statusEl.textContent = tr('Signed in as {email}', { email: me.email })
  form.hidden = true
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const response = await fetch('/api/auth/token', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: data.get('email'), password: data.get('password') }),
  })
  if (!response.ok) {
    statusEl.textContent = tr('Invalid email or password')
    return
  }
  const { accessToken } = await response.json()
  localStorage.setItem('access_token', accessToken)
  await show()
})

show()
