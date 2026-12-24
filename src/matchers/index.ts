import AxeBuilder from '@axe-core/playwright'
import { expect as base, type Locator, type Page } from '@playwright/test'
import { z } from 'zod'

// The shape only (something@domain.tld), not a full RFC 5322 check: jan@gmail..com passes, hence toHaveEmailFormat
// and not toBeValidEmail. Good enough to catch "not an email at all"; the app's own validation is tested through the app
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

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

  // Both matchers below are built on web-first matchers, so they retry until the timeout like toHaveText.
  // base(locator) is a fresh expect: it knows the config's timeout, not one set with expect.configure({ timeout }).
  // this.timeout carries that one over; options.timeout is the caller's own.
  async toHaveUserRole(locator: Locator, expected: 'user' | 'editor' | 'admin', options?: { timeout?: number }) {
    const timeout = options?.timeout ?? this.timeout
    let pass = true
    let actual: unknown
    let cause = ''
    try {
      // data-role is the machine-readable role; the visible text can be translated or styled
      if (this.isNot) await base(locator).not.toHaveAttribute('data-role', expected, { timeout })
      else await base(locator).toHaveAttribute('data-role', expected, { timeout })
    } catch (error) {
      pass = false
      actual = (error as { matcherResult?: { actual?: unknown } }).matcherResult?.actual
      // Keep the real cause: "found none" can also mean the locator matched two elements
      cause = error instanceof Error ? error.message : String(error)
    }
    if (this.isNot) pass = !pass
    return {
      pass,
      name: 'toHaveUserRole',
      expected,
      actual,
      message: () =>
        pass
          ? `Expected role not to be "${expected}", but found "${typeof actual === 'string' ? actual : 'none'}"\n\n${cause}`
          : `Expected role "${expected}", but found "${typeof actual === 'string' ? actual : 'none'}"\n\n${cause}`,
    }
  },

  // toHaveEmailFormat: the same shape, built on toHaveValue(EMAIL)
  async toHaveEmailFormat(locator: Locator, options?: { timeout?: number }) {
    const timeout = options?.timeout ?? this.timeout
    let pass = true
    let actual: unknown
    let cause = ''
    try {
      if (this.isNot) await base(locator).not.toHaveValue(EMAIL, { timeout })
      else await base(locator).toHaveValue(EMAIL, { timeout })
    } catch (error) {
      pass = false
      actual = (error as { matcherResult?: { actual?: unknown } }).matcherResult?.actual
      // Keep the real cause: "found none" can also mean the locator matched two elements
      cause = error instanceof Error ? error.message : String(error)
    }
    if (this.isNot) pass = !pass
    return {
      pass,
      name: 'toHaveEmailFormat',
      expected: EMAIL,
      actual,
      message: () =>
        pass
          ? `Expected no email format, but received "${typeof actual === 'string' ? actual : 'nothing'}"\n\n${cause}`
          : `Expected an email format, but received "${typeof actual === 'string' ? actual : 'nothing'}"\n\n${cause}`,
    }
  },
})
