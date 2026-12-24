import { test, expect } from '@fixtures'
import stableBands from '../data/salary-bands.json' with { type: 'json' }

// The /careers table renders whatever GET /api/salary-bands returns, and HR changes those bands without a deploy.
// Answer the call with a dataset kept in the repo, so the UI test never breaks because the data moved.
// The real API's shape has its own check: tests/data-driven/salary.spec.ts reads the live /careers/salary pages.
test.describe('Salary bands table', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/salary-bands', async (route) => {
      await route.fulfill({ json: stableBands })
    })
  })

  test('shows every band from the API, the last one included', async ({ careersPage }) => {
    await careersPage.goto()

    await expect(careersPage.status).toHaveText('3 salary bands')
    await expect(careersPage.bandRows).toHaveCount(3)
    // Every row, in order, cell by cell - the middle one too: a count plus the first and last would miss a wrong row
    // in between. salary-bands-drops-last loses the last one.
    for (const [i, band] of stableBands.entries()) {
      await expect(careersPage.bandRows.nth(i).getByRole('cell')).toHaveText([
        band.role,
        band.country,
        String(band.min),
        String(band.max),
        band.currency,
      ])
    }
  })
})
