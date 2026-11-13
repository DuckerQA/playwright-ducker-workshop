// PostToolUse hook: after Claude edits a .ts file in tests/, src/ or apps/, typecheck and lint it.
// Exit code 2 sends stderr back to Claude, so it fixes the problem in the same turn.
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const input = JSON.parse(
  await new Promise((resolve) => {
    let data = ''
    process.stdin.on('data', (chunk) => (data += chunk))
    process.stdin.on('end', () => resolve(data))
  }),
)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const file = input.tool_input?.file_path
if (!file || !file.endsWith('.ts')) process.exit(0)
const relative = path.relative(root, file)
if (!/^(tests|src|apps|scripts)\//.test(relative)) process.exit(0)

const problems = []
for (const [label, cmd, args] of [
  ['eslint', 'npx', ['eslint', relative]],
  ['tsc', 'npx', ['tsc', '--noEmit']],
]) {
  try {
    execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: 'pipe' })
  } catch (error) {
    problems.push(`${label}:\n${error.stdout}${error.stderr}`.trim())
  }
}

if (problems.length) {
  console.error(`Checks failed after editing ${relative}. Fix these before continuing:\n\n${problems.join('\n\n')}`)
  process.exit(2)
}
