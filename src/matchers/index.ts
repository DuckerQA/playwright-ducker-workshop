import AxeBuilder from '@axe-core/playwright'
import { expect as base, type Locator, type Page } from '@playwright/test'
import { z } from 'zod'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

export const expect = base.extend({
  // Automated scans find only part of WCAG issues. Keyboard and focus tests are still needed.
  // `rules` runs only those axe rules (e.g. ['image-alt']) instead of the whole WCAG tag set
  async toHaveNoA11yViolations(page: Page, options: { exclude?: string[]; rules?: string[] } = {}) {
    let builder = options.rules
      ? new AxeBuilder({ page }).withRules(options.rules)
      : new AxeBuilder({ page }).withTags(WCAG_TAGS)
    for (const selector of options.exclude ?? []) builder = builder.exclude(selector)
    const { violations } = await builder.analyze()

    const pass = violations.length === 0
    const details = violations
      .map((v) => `- ${v.id} (${v.impact}): ${v.help}\n${v.nodes.map((n) => `    ${n.target.join(' ')}`).join('\n')}`)
      .join('\n')
    return {
      pass,
      name: 'toHaveNoA11yViolations',
      message: () =>
        pass
          ? 'Expected accessibility violations, found none'
          : `${violations.length} accessibility violation(s) on ${page.url()}:\n${details}`,
    }
  },

  toMatchSchema(received: unknown, schema: z.ZodType) {
    const result = schema.safeParse(received)
    return {
      pass: result.success,
      name: 'toMatchSchema',
      message: () =>
        result.success
          ? 'Expected value not to match the schema'
          : `Schema mismatch:\n${z.prettifyError(result.error)}`,
    }
  },

  // Built on a web-first matcher, so it retries like toHaveText
  async toHaveUserRole(locator: Locator, expected: 'user' | 'editor' | 'admin', options?: { timeout?: number }) {
    let pass = true
    let actual: unknown
    try {
      // The role the admin sees, not a data attribute
      if (this.isNot) await base(locator).not.toHaveText(expected, options)
      else await base(locator).toHaveText(expected, options)
    } catch (error) {
      pass = false
      actual = (error as { matcherResult?: { actual?: unknown } }).matcherResult?.actual
    }
    if (this.isNot) pass = !pass
    return {
      pass,
      name: 'toHaveUserRole',
      expected,
      actual,
      message: () =>
        pass
          ? `Expected role not to be "${expected}"`
          : `Expected role "${expected}", but found "${typeof actual === 'string' ? actual : 'none'}"`,
    }
  },
})
