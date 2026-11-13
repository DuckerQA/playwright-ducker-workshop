import { z } from 'zod'
import { test, expect } from '@fixtures'
import { SalaryCase } from '@api/schemas'
import rawCases from '../data/salary-cases.json' with { type: 'json' }

// A JSON import is never type-checked: validate it, so a typo fails here and not in 7 tests
const cases = z
  .array(SalaryCase)
  .parse(rawCases)
  // Run a subset without touching code: SALARY_COUNTRY=DE npx playwright test salary
  .filter((c) => !process.env.SALARY_COUNTRY || c.country === process.env.SALARY_COUNTRY)

test.describe('Salary bands (data-driven)', () => {
  for (const data of cases) {
    test(`[${data.id}] ${data.role} in ${data.country}`, async ({ salaryPage }) => {
      const context = `${data.id}: ${data.role} in ${data.country}`
      await salaryPage.goto(data.country, data.role)

      await expect(salaryPage.min, `Min salary for ${context}`).toHaveText(String(data.expectedMin))
      await expect(salaryPage.max, `Max salary for ${context}`).toHaveText(String(data.expectedMax))
      await expect(salaryPage.currency, `Currency for ${context}`).toHaveText(data.currency)
    })
  }

  test('min is below max in every case (the data itself is sane)', () => {
    for (const c of cases) expect(c.expectedMin, c.id).toBeLessThan(c.expectedMax)
  })
})
