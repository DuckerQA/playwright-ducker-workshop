import { Router } from 'express'
import { view } from '../http.ts'
import { layout } from '../views/layout.ts'

// Ducker Lite: a small client-rendered account view that keeps its access token in localStorage (like many SPAs),
// not in a cookie. It logs in through POST /api/auth/token and calls the API with "Authorization: Bearer".
export const litePages = Router()

litePages.get('/app', (req, res) => {
  const ctx = view(req)
  const { tr } = ctx
  res.send(
    layout(
      ctx,
      'Ducker Lite',
      `    <h1>Ducker Lite</h1>
    <noscript><p>${tr('Ducker Lite needs JavaScript. Use {link} instead.', { link: `<a href="/account">${tr('your account')}</a>` })}</p></noscript>
    <!-- Empty at load: announce.js re-inserts a status that is already in the HTML, which would overwrite lite.js -->
    <p id="lite-status" role="status"></p>
    <form id="lite-login" class="stack-form" hidden>
      <div class="field"><label for="lite-email">${tr('Email')}</label><input id="lite-email" name="email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="lite-password">${tr('Password')}</label><input id="lite-password" name="password" type="password" autocomplete="current-password" required></div>
      <button type="submit">${tr('Sign in to Lite')}</button>
    </form>`,
      '<script src="/lite.js" defer></script>',
    ),
  )
})
