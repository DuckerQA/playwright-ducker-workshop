import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'

// Each run gets its own free port, so a shop that is already running is never reused by mistake
export function freePort() {
  return new Promise<number>((resolve, reject) => {
    const server = net.createServer().listen(0, () => {
      const { port } = server.address() as net.AddressInfo
      server.close(() => resolve(port))
    })
    server.on('error', reject)
  })
}

// The local shop is the target, never an external BASE_URL
const { BASE_URL: _external, ...shellEnv } = process.env

export interface RunResult {
  passed: boolean
  output: string
  // Spec files with at least one failed test, relative to the repo root (e.g. tests/cart/add-to-cart.spec.ts)
  failedFiles: string[]
  // Single tests as "file › title" (file relative to the repo root), for comparing two runs test by test
  passedTests: string[]
  failedTests: string[]
  // Errors outside any test: webServer crash, config or import errors
  globalErrors: string[]
}

interface JsonSuite {
  file: string
  specs: { ok: boolean; file: string; title: string }[]
  suites?: JsonSuite[]
}

function failedFilesOf(suites: JsonSuite[] = []): string[] {
  return suites.flatMap((s) => [
    ...s.specs.filter((spec) => !spec.ok).map((spec) => spec.file),
    ...failedFilesOf(s.suites),
  ])
}

function specsOf(suites: JsonSuite[] = []): JsonSuite['specs'] {
  return suites.flatMap((s) => [...s.specs, ...specsOf(s.suites)])
}

// Runs Playwright against a fresh shop with the given seeded bugs ('' = clean app)
export async function runPlaywright(args: string[], bugs: string) {
  const port = await freePort()
  const runDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ducker-run-'))
  const jsonFile = path.join(runDir, 'report.json')
  // Own output dir too: Playwright empties it when a run starts, and must not wipe a parallel run's artifacts
  const fullArgs = [
    'playwright',
    'test',
    ...args,
    '--retries=0',
    '--workers=2',
    '--reporter=dot,json',
    `--output=${path.join(runDir, 'results')}`,
  ]
  // Own port, own report and own auth sessions: runs in parallel never see each other's state
  const env = {
    ...shellEnv,
    BUGS: bugs,
    PORT: String(port),
    PLAYWRIGHT_JSON_OUTPUT_FILE: jsonFile,
    AUTH_DIR: path.join(runDir, 'auth'),
  }
  return new Promise<RunResult>((resolve) => {
    const child = spawn('npx', fullArgs, { env })
    let output = ''
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.on('close', (code) => {
      let failedFiles: string[] = []
      let passedTests: string[] = []
      let failedTests: string[] = []
      let globalErrors: string[] = []
      try {
        const report = JSON.parse(fs.readFileSync(jsonFile, 'utf8')) as {
          config: { rootDir: string }
          suites: JsonSuite[]
          errors: { message?: string }[]
        }
        // Spec paths in the report are relative to testDir; make them relative to the repo root
        const prefix = path.relative(process.cwd(), report.config.rootDir)
        failedFiles = [...new Set(failedFilesOf(report.suites).map((f) => path.join(prefix, f)))]
        const specs = specsOf(report.suites).map((spec) => ({
          ok: spec.ok,
          id: `${path.join(prefix, spec.file)} › ${spec.title}`,
        }))
        passedTests = specs.filter((spec) => spec.ok).map((spec) => spec.id)
        failedTests = specs.filter((spec) => !spec.ok).map((spec) => spec.id)
        globalErrors = report.errors.map((e) => e.message ?? 'unknown error')
      } catch {
        globalErrors = ['no JSON report: Playwright did not finish']
      }
      fs.rmSync(runDir, { recursive: true, force: true })
      resolve({ passed: code === 0, output, failedFiles, passedTests, failedTests, globalErrors })
    })
  })
}
