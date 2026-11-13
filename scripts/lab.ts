// Labs: a test that looks fine, passes, and still misses a bug. Your job: make it catch the bug.
//
//   npm run lab -- 01              check your exercise.spec.ts
//   npm run lab -- 01 --solution   check the reference solution
//   npm run lab -- --verify        CI: every exercise misses its bug, every solution catches it

import fs from 'node:fs'
import path from 'node:path'
import { runPlaywright } from './lib/run-playwright.ts'

interface Lab {
  dir: string
  title: string
  bug: string
}

const LABS = path.join(import.meta.dirname, '../labs')
const labs: Lab[] = fs
  .readdirSync(LABS)
  .filter((d) => fs.existsSync(path.join(LABS, d, 'lab.json')))
  .sort()
  .map((dir) => ({
    dir,
    ...(JSON.parse(fs.readFileSync(path.join(LABS, dir, 'lab.json'), 'utf8')) as Omit<Lab, 'dir'>),
  }))

async function check(lab: Lab, file: 'exercise' | 'solution') {
  const spec = `${lab.dir}/${file}.spec.ts`
  const args = ['--config', 'labs/playwright.config.ts', '--project=labs', `labs/${spec}`]
  const clean = await runPlaywright(args, '')
  const buggy = clean.passed ? await runPlaywright(args, lab.bug) : undefined
  return { spec, clean, catches: buggy ? !buggy.passed : false }
}

const args = process.argv.slice(2)

if (args.includes('--verify')) {
  let ok = true
  const results: { lab: string; ok: boolean }[] = []
  for (const lab of labs) {
    const exercise = await check(lab, 'exercise')
    const solution = await check(lab, 'solution')
    const good = exercise.clean.passed && !exercise.catches && solution.clean.passed && solution.catches
    ok &&= good
    results.push({ lab: lab.dir, ok: good })
    console.log(
      `${good ? 'ok  ' : 'FAIL'} ${lab.dir}  exercise misses the bug: ${!exercise.catches}, solution catches it: ${solution.catches}`,
    )
  }
  if (process.env.LABS_REPORT) {
    const report = { passed: results.filter((r) => r.ok).length, total: results.length, results }
    fs.writeFileSync(process.env.LABS_REPORT, JSON.stringify(report, null, 2))
  }
  process.exit(ok ? 0 : 1)
}

const lab = labs.find((l) => l.dir.startsWith(args[0] ?? '-'))
if (!lab) {
  console.log('Labs:\n' + labs.map((l) => `  ${l.dir}  ${l.title}`).join('\n') + '\n\nRun: npm run lab -- <number>')
  process.exit(args[0] ? 1 : 0)
}

const result = await check(lab, args.includes('--solution') ? 'solution' : 'exercise')
console.log(`\n${lab.title}\n${result.spec}\n`)
if (!result.clean.passed) {
  console.log('✗ The test fails on the clean app. A test must pass when nothing is broken:\n')
  console.log(result.clean.output)
  process.exit(1)
}
console.log('✓ Passes on the clean app')
if (!result.catches) {
  console.log(`✗ Still green with the bug "${lab.bug}" switched on. Read labs/${lab.dir}/README.md and try again.`)
  process.exit(1)
}
console.log(`✓ Fails with the bug "${lab.bug}" switched on. Lab done!`)
