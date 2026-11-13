import { spawn } from 'node:child_process'
import net from 'node:net'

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

// Runs Playwright against a fresh shop with the given seeded bugs ('' = clean app)
export async function runPlaywright(args: string[], bugs: string) {
  const port = await freePort()
  const fullArgs = ['playwright', 'test', ...args, '--retries=0', '--workers=2', '--reporter=dot']
  return new Promise<{ passed: boolean; output: string }>((resolve) => {
    const child = spawn('npx', fullArgs, { env: { ...shellEnv, BUGS: bugs, PORT: String(port) } })
    let output = ''
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()))
    child.on('close', (code) => resolve({ passed: code === 0, output }))
  })
}
