// Fault injection: "would my tests notice if this broke?"
// For every seeded bug in Ducker Shop, start the shop with only that bug switched on
// and run the spec that claims to catch it. The spec must FAIL. A spec that stays
// green with the bug on is a test that cannot fail, and the run exits with 1.
// "Caught" means a test in that spec failed. A run that fails for another reason
// (setup project, webServer crash, no tests) is "broken", not caught, and also exits with 1.
// If the bug only breaks the setup project, the spec is re-run without dependencies to prove it on its own.
//
//   npm run fault-injection                 all bugs
//   npm run fault-injection -- overlay      selected bugs
//   FI_CONCURRENCY=2 npm run fault-injection
//   npm run fault-injection -- --changed-since origin/main
//                                           bugs whose caughtBy spec changed since the merge base (PRs); all bugs
//                                           when a change can affect every spec (src/, the app, setup, config, ...)

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import { BUGS, type BugId } from '../apps/ducker-shop/bugs.ts'
import { runPlaywright } from './lib/run-playwright.ts'

// A change in one of these can change what any spec catches, so it re-checks every bug
const AFFECTS_ALL = [
  /^src\//,
  /^apps\//, // bugs.ts and the code the bugs are injected into
  /^tests\/(?!.+\.spec\.ts$)/, // setup, test data, baselines: anything in tests/ that is not a spec
  /^scripts\/(fault-injection\.ts|lib\/)/,
  /^(playwright\.config\.ts|tsconfig\.json|package(-lock)?\.json|\.env\.example)$/, // CI runs on .env.example
  /^\.github\/workflows\//,
]

function changedSince(ref: string): BugId[] {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)
  const base = git('merge-base', ref, 'HEAD')[0]!
  // Against the working tree, plus untracked files: the same as the PR diff on CI, and includes local edits
  const changed = [...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')]
  const all = Object.keys(BUGS) as BugId[]
  const shared = changed.find((f) => AFFECTS_ALL.some((re) => re.test(f)))
  if (shared) {
    console.log(`Changed since ${ref}: ${shared} can affect every spec, so all ${all.length} bugs run`)
    return all
  }
  const picked = all.filter((id) => changed.includes(BUGS[id].caughtBy))
  console.log(`Changed since ${ref}: ${picked.length} bug(s) with a changed caughtBy spec: ${picked.join(', ') || '-'}`)
  return picked
}

const args = process.argv.slice(2)
const sinceAt = args.indexOf('--changed-since')
const since = sinceAt >= 0 ? args.splice(sinceAt, 2)[1] : undefined
if (sinceAt >= 0 && (!since || args.length)) {
  console.error('Usage: --changed-since <ref> takes a git ref and no bug names')
  process.exit(2)
}
const requested = (since ? changedSince(since) : args.length ? args : Object.keys(BUGS)) as BugId[]
if (!requested.length) {
  console.log('No seeded bug to check: nothing to do')
  process.exit(0)
}
// Bugs whose spec only runs on one OS (visual baselines are Linux-only) are skipped elsewhere and reported as such
const platformOf = (id: BugId): string | undefined => {
  const bug = BUGS[id]
  return 'platform' in bug ? bug.platform : undefined
}
const skipped = requested.filter((id) => (platformOf(id) ?? process.platform) !== process.platform)
const selected = requested.filter((id) => !skipped.includes(id))
// Each run starts its own shop and browsers: keep the total load reasonable
const concurrency = Number(process.env.FI_CONCURRENCY ?? Math.max(1, Math.floor(os.cpus().length / 3)))

// A bug that only shows in one engine names its project (e.g. webkit); the rest run on Chromium
const projectOf = (id: BugId): string => {
  const bug = BUGS[id]
  return 'project' in bug ? bug.project : 'chromium'
}
const run = (specs: string[], bug: string, project = 'chromium') =>
  runPlaywright([...specs, `--project=${project}`], bug)

// Baseline first: if the specs fail on the clean app, a "caught" result would mean nothing
const specs = [...new Set(selected.map((id) => BUGS[id].caughtBy))]
for (const project of new Set(selected.map(projectOf))) {
  const baseline = await run(
    [...new Set(selected.filter((id) => projectOf(id) === project).map((id) => BUGS[id].caughtBy))],
    '',
    project,
  )
  if (!baseline.passed) {
    console.error(`Baseline run (${project}) failed on the clean app, fix that first:\n`, baseline.output)
    process.exit(1)
  }
}
console.log(
  `Baseline: ${specs.length} spec(s) green on the clean app. Injecting ${selected.length} bug(s), ${concurrency} at a time\n`,
)

type Outcome = 'caught' | 'SURVIVED' | 'BROKEN'
const queue = [...selected]
const rows: { id: BugId; caughtBy: string; outcome: Outcome }[] = []
async function worker() {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const { caughtBy } = BUGS[id]
    const result = await run([caughtBy], id, projectOf(id))
    let outcome: Outcome = result.passed
      ? 'SURVIVED'
      : result.failedFiles.includes(caughtBy) && !result.globalErrors.length
        ? 'caught'
        : 'BROKEN'
    let note = ''
    // The bug broke the setup project, so the spec never ran. Run the spec without dependencies: a test of that spec
    // which passes on the clean app that way (so it doesn't need setup) has to fail with the bug, to count as caught
    // by that spec. Compared test by test: the spec's other tests may need setup's sessions and fail either way.
    const setupOnly = result.failedFiles.length > 0 && result.failedFiles.every((f) => f.startsWith('tests/setup/'))
    if (outcome === 'BROKEN' && setupOnly && !result.globalErrors.length) {
      const alone = (bug: string) => run([caughtBy, '--no-deps'], bug, projectOf(id))
      const [clean, bugged] = [await alone(''), await alone(id)]
      const ownTest = (test: string) => test.startsWith(`${caughtBy} › `) && clean.passedTests.includes(test)
      if (bugged.failedTests.some(ownTest)) {
        outcome = 'caught'
        note = '  (also breaks setup)'
      }
    }
    const why =
      outcome === 'BROKEN'
        ? `  <- ${[...result.globalErrors, ...result.failedFiles].join('; ') || 'no failed test reported'}`
        : note
    console.log(`${outcome.padEnd(9)} ${id.padEnd(26)} ${caughtBy}${why}`)
    rows.push({ id, caughtBy, outcome })
  }
}
await Promise.all(Array.from({ length: concurrency }, worker))

const ids = (outcome: Outcome) => rows.filter((r) => r.outcome === outcome).map((r) => r.id)
const caught = ids('caught').length
console.log(`\n${caught}/${rows.length} seeded bugs caught`)
if (skipped.length) {
  console.log(`Skipped on ${process.platform}: ${skipped.map((id) => `${id} (${platformOf(id)} only)`).join(', ')}`)
}
if (process.env.FI_REPORT) {
  const report = { caught, total: rows.length, survived: ids('SURVIVED'), broken: ids('BROKEN'), skipped }
  fs.writeFileSync(process.env.FI_REPORT, JSON.stringify(report, null, 2))
}
if (ids('SURVIVED').length) {
  console.error(`Not caught: ${ids('SURVIVED').join(', ')}. Those specs pass with the bug switched on.`)
}
if (ids('BROKEN').length) {
  console.error(`Broken runs: ${ids('BROKEN').join(', ')}. They failed, but not in the spec that claims the bug.`)
}
if (caught !== rows.length) process.exit(1)
