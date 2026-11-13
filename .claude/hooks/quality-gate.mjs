// Stop hook: before Claude finishes, the repo must typecheck and lint cleanly.
// Lint already bans test.skip/fixme/only, waitForTimeout, networkidle, force and missing awaits,
// so an agent cannot "make it green" with those. Exit code 2 makes Claude continue and fix it.
import { execFileSync } from 'node:child_process'

const input = JSON.parse(
  await new Promise((resolve) => {
    let data = ''
    process.stdin.on('data', (chunk) => (data += chunk))
    process.stdin.on('end', () => resolve(data))
  }),
)

// Already continuing because of this hook: don't loop forever
if (input.stop_hook_active) process.exit(0)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

// Nothing changed in code: nothing to check
const changed = execFileSync('git', ['status', '--porcelain', '--', 'tests', 'src', 'apps', 'scripts'], {
  cwd: root,
  encoding: 'utf8',
})
if (!changed.trim()) process.exit(0)

try {
  execFileSync('npm', ['run', '--silent', 'typecheck'], { cwd: root, stdio: 'pipe', encoding: 'utf8' })
  execFileSync('npm', ['run', '--silent', 'lint'], { cwd: root, stdio: 'pipe', encoding: 'utf8' })
} catch (error) {
  console.error(
    `Quality gate failed. Fix this before finishing (do not skip or weaken tests):\n${error.stdout}${error.stderr}`,
  )
  process.exit(2)
}
