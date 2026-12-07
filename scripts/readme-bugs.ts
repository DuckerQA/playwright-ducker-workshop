// Writes the seeded-bug table and count in README.md from apps/ducker-shop/bugs.ts, so the docs can't drift.
//   npm run readme:bugs            update README.md
//   npm run readme:bugs -- --check exit 1 if README.md is out of date (CI)

import fs from 'node:fs'
import prettier from 'prettier'
import { BUGS } from '../apps/ducker-shop/bugs.ts'

const BLOG = 'https://ducker-website.vercel.app/blog'
const file = new URL('../README.md', import.meta.url)
const current = fs.readFileSync(file, 'utf8')

const article = (slug: string) =>
  slug.includes('(planned)') ? `${slug.replace(' (planned)', '')} (planned)` : `[${slug}](${BLOG}/${slug}/)`
const rows = Object.entries(BUGS).map(
  ([id, bug]) =>
    `| \`${id}\` | ${bug.description} | \`${bug.caughtBy}\`${'project' in bug ? ` (${bug.project} only)` : ''} | ${article(bug.article)} |`,
)
const table = ['| Bug | What breaks | Caught by | Article |', '| --- | --- | --- | --- |', ...rows].join('\n')

const updated = current
  .replace(/<!-- bugs:start -->[\s\S]*<!-- bugs:end -->/, `<!-- bugs:start -->\n${table}\n<!-- bugs:end -->`)
  .replace(/with \d+ bugs you can switch on/, `with ${rows.length} bugs you can switch on`)
const formatted = await prettier.format(updated, { ...(await prettier.resolveConfig(file)), parser: 'markdown' })

if (process.argv.includes('--check')) {
  if (formatted !== current) {
    console.error('README.md is out of date with bugs.ts: run npm run readme:bugs')
    process.exit(1)
  }
  console.log(`README.md lists all ${rows.length} seeded bugs`)
} else {
  fs.writeFileSync(file, formatted)
  console.log(`README.md: ${rows.length} seeded bugs`)
}
