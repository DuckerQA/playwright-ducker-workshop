import { test, expect, type Page } from '@fixtures'

// Collects what a user never sees: console errors and uncaught exceptions
function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  return errors
}

const staticPages = [
  { path: '/', heading: 'Rubber ducks for testers' },
  { path: '/login', heading: 'Log in' },
  { path: '/careers/salary/gb/engineer', heading: 'Engineer salary in GB' },
]

test.describe('No silent JavaScript errors', () => {
  // This spec shows the pattern by hand; the global guard in @fixtures is switched off here
  test.use({ allowPageErrors: true })

  for (const { path, heading } of staticPages) {
    test(`${path} runs without console errors or uncaught exceptions`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      expect(errors, `JS errors on ${path}`).toEqual([])
    })
  }

  test('/deals runs without errors once its data and live stock have arrived', async ({ page, dealsPage }) => {
    const errors = collectErrors(page)
    await dealsPage.goto()
    // Client-rendered: wait for the last thing the scripts do, not just for the heading
    await expect(dealsPage.status).toHaveText('4 deals')
    await expect(dealsPage.deal('Pirate Duck').stock).toHaveText('Sold out')
    expect(errors, 'JS errors on /deals').toEqual([])
  })
})
