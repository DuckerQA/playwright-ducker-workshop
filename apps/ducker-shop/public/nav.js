// Mobile menu. Without JS the toggle stays hidden and every link is visible, so the shop still works.
{
  const nav = document.querySelector('.site-header nav')
  const toggle = nav.querySelector('.nav-toggle')
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    nav.dataset.menu = open ? 'open' : 'closed'
  }
  setOpen(false)
  toggle.hidden = false
  // A menu rendered hidden (seeded bug nav-requires-js) only appears once this script runs
  nav.querySelector('.nav-menu').hidden = false
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
  nav.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return
    setOpen(false)
    toggle.focus()
  })
}

// Language menu: a <details> already works without JS. Close it on Escape and on a click outside, like a menu.
{
  const menu = document.querySelector('.lang-menu')
  document.addEventListener('click', (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false
  })
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return
    event.stopPropagation()
    menu.open = false
    menu.querySelector('summary').focus()
  })
}
