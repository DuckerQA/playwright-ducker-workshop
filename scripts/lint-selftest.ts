// "Who tests the linter?" Lints a file full of known anti-patterns and fails
// if any of the expected rules no longer reports it.
import { ESLint } from 'eslint'

const FILE = 'tests/__lint-selftest__/bad.spec.ts'
const EXPECTED = [
  'playwright/no-skipped-test',
  'playwright/missing-playwright-await',
  '@typescript-eslint/no-floating-promises',
  'playwright/no-wait-for-timeout',
  'playwright/no-networkidle',
  'playwright/prefer-web-first-assertions',
  'playwright/no-force-option',
  'playwright/prefer-locator',
]

// The folder is ignored for normal runs; lint it on purpose here
const [result] = await new ESLint({ ignore: false }).lintFiles([FILE])
const reported = new Set(result?.messages.map((m) => m.ruleId))
const missing = EXPECTED.filter((rule) => !reported.has(rule))

for (const rule of EXPECTED) console.log(`${missing.includes(rule) ? 'MISSING' : 'ok     '} ${rule}`)
if (missing.length) {
  console.error(`\nThe lint config no longer catches: ${missing.join(', ')}`)
  process.exit(1)
}
