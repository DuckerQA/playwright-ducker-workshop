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
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
  nav.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return
    setOpen(false)
    toggle.focus()
  })
}
