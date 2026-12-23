import { test, expect } from '@fixtures'
import { SalaryCases } from '@api/schemas'
import rawCases from '../data/salary-cases.json' with { type: 'json' }

// Run a subset without touching code: SALARY_COUNTRY=DE npx playwright test salary
const country = process.env.SALARY_COUNTRY
// TypeScript types this JSON as plain strings and numbers, and the runner doesn't type-check at all:
// validate it, so a typo fails here and not in 7 tests
const cases = SalaryCases.parse(rawCases).filter((c) => !country || c.country === country)
// A filter that matches nothing must fail: tests in other files would still turn the run green
if (country && cases.length === 0) throw new Error(`SALARY_COUNTRY=${country} matches no salary case`)

test.describe('Salary bands (data-driven)', () => {
  for (const data of cases) {
    test(`[${data.id}] ${data.role} in ${data.country}`, async ({ salaryPage }) => {
      const context = `${data.id}: ${data.role} in ${data.country}`

      // Steps name the part that broke in the report: "SAL-002 failed in Verify currency"
      await test.step('Open the salary page', async () => {
        await salaryPage.goto(data.country, data.role)
      })

      await test.step('Verify salary range', async () => {
        await expect(salaryPage.min, `Min salary for ${context}`).toHaveText(String(data.expectedMin))
        await expect(salaryPage.max, `Max salary for ${context}`).toHaveText(String(data.expectedMax))
      })

      await test.step('Verify currency', async () => {
        await expect(salaryPage.currency, `Currency for ${context}`).toHaveText(data.currency)
      })
    })
  }
})
