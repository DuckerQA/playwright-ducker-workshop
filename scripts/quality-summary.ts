// Builds quality.json (latest run) and history.json (last 60 runs) for the blog's /quality page.
//
//   node scripts/quality-summary.ts --results results.json --fi fault-injection.json --labs labs.json --out data/

import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}
const readJson = (file: string | undefined): unknown =>
  file && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined

// Only the parts of each report we use; a missing report becomes null instead of crashing the summary
const PlaywrightReport = z.object({
  config: z.object({ version: z.string() }),
  stats: z.object({
    startTime: z.string(),
    duration: z.number(),
    expected: z.number(),
    unexpected: z.number(),
    flaky: z.number(),
    skipped: z.number(),
  }),
})
const FaultInjection = z.object({ caught: z.number(), total: z.number(), survived: z.array(z.string()) })
const Labs = z.object({ passed: z.number(), total: z.number() })

const results = PlaywrightReport.safeParse(readJson(arg('results')))
const faultInjection = FaultInjection.safeParse(readJson(arg('fi')))
const labs = Labs.safeParse(readJson(arg('labs')))
const out = arg('out') ?? '.'

const {
  GITHUB_SHA = 'local',
  GITHUB_SERVER_URL,
  GITHUB_REPOSITORY,
  GITHUB_RUN_ID,
  GITHUB_EVENT_NAME = 'local',
} = process.env
const stats = results.success ? results.data.stats : undefined

const summary = {
  generatedAt: new Date().toISOString(),
  commit: GITHUB_SHA.slice(0, 7),
  trigger: GITHUB_EVENT_NAME,
  runUrl: GITHUB_RUN_ID ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}` : null,
  playwright: results.success ? results.data.config.version : null,
  tests: stats
    ? {
        total: stats.expected + stats.unexpected + stats.flaky + stats.skipped,
        passed: stats.expected,
        failed: stats.unexpected,
        flaky: stats.flaky,
        skipped: stats.skipped,
        durationMs: Math.round(stats.duration),
      }
    : null,
  faultInjection: faultInjection.success ? faultInjection.data : null,
  labs: labs.success ? labs.data : null,
}

fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'quality.json'), `${JSON.stringify(summary, null, 2)}\n`)

const historyFile = path.join(out, 'history.json')
const history = z.array(z.unknown()).catch([]).parse(readJson(historyFile))
fs.writeFileSync(historyFile, `${JSON.stringify([...history, summary].slice(-60), null, 2)}\n`)

console.log(JSON.stringify(summary, null, 2))
