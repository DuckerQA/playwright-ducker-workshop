// Fault injection: "would my tests notice if this broke?"
// For every seeded bug in Ducker Shop, start the shop with only that bug switched on
// and run the spec that claims to catch it. The spec must FAIL. A spec that stays
// green with the bug on is a test that cannot fail, and the run exits with 1.
//
//   npm run fault-injection                 all bugs
//   npm run fault-injection -- overlay      selected bugs
//   FI_CONCURRENCY=2 npm run fault-injection

import fs from 'node:fs'
import os from 'node:os'
import { BUGS, type BugId } from '../apps/ducker-shop/bugs.ts'
import { runPlaywright } from './lib/run-playwright.ts'

const selected = (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BUGS)) as BugId[]
// Each run starts its own shop and browsers: keep the total load reasonable
const concurrency = Number(process.env.FI_CONCURRENCY ?? Math.max(1, Math.floor(os.cpus().length / 3)))

const run = (specs: string[], bug: string) => runPlaywright([...specs, '--project=chromium'], bug)

// Baseline first: if the specs fail on the clean app, a "caught" result would mean nothing
const specs = [...new Set(selected.map((id) => BUGS[id].caughtBy))]
const baseline = await run(specs, '')
if (!baseline.passed) {
  console.error('Baseline run failed on the clean app, fix that first:\n', baseline.output)
  process.exit(1)
}
console.log(
  `Baseline: ${specs.length} spec(s) green on the clean app. Injecting ${selected.length} bug(s), ${concurrency} at a time\n`,
)

const queue = [...selected]
const rows: { id: BugId; caughtBy: string; survived: boolean }[] = []
async function worker() {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const { caughtBy } = BUGS[id]
    const { passed } = await run([caughtBy], id)
    console.log(`${(passed ? 'SURVIVED' : 'caught').padEnd(9)} ${id.padEnd(26)} ${caughtBy}`)
    rows.push({ id, caughtBy, survived: passed })
  }
}
await Promise.all(Array.from({ length: concurrency }, worker))

const survived = rows.filter((r) => r.survived)
console.log(`\n${rows.length - survived.length}/${rows.length} seeded bugs caught`)
if (process.env.FI_REPORT) {
  const report = { caught: rows.length - survived.length, total: rows.length, survived: survived.map((r) => r.id) }
  fs.writeFileSync(process.env.FI_REPORT, JSON.stringify(report, null, 2))
}
if (survived.length) {
  console.error(`Not caught: ${survived.map((r) => r.id).join(', ')}. Those specs pass with the bug switched on.`)
  process.exit(1)
}
