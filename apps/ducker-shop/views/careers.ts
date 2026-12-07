import type { Currency, JobRole } from '../data.ts'
import { layout, messagePage, type ViewContext } from './layout.ts'

export function salaryPage(
  ctx: ViewContext,
  band: { country: string; role: JobRole; currency: Currency; min: number; max: number },
) {
  return layout(
    ctx,
    'Salary band',
    `    <h1>${band.role[0]}${band.role.slice(1).toLowerCase()} salary in ${band.country}</h1>
    <dl data-testid="salary-band">
      <dt>Minimum</dt><dd data-testid="salary-min">${band.min}</dd>
      <dt>Maximum</dt><dd data-testid="salary-max">${band.max}</dd>
      <dt>Currency</dt><dd data-testid="currency">${band.currency}</dd>
    </dl>`,
  )
}

export const salaryNotFound = (ctx: ViewContext) =>
  messagePage(ctx, 'No salary band', 'We are not hiring for that role there yet.')
