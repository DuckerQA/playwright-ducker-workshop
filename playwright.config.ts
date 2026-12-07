import { defineConfig, devices } from '@playwright/test'
import { env } from './src/env'

const CI = !!process.env.CI

export default defineConfig({
  testDir: './tests',
  testIgnore: '**/__lint-selftest__/**',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  // A test that needed a retry on CI is reported as a failure, not hidden as "flaky"
  failOnFlakyTests: CI,
  reporter: CI
    ? [
        ['github'],
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/junit.xml' }],
        // Read by scripts/quality-summary.ts for the blog's /quality page
        ['json', { outputFile: 'test-results/results.json' }],
      ]
    : [['list'], ['html', { open: 'never' }]],
  // Visual baselines live next to the specs and are made on Linux only (the CI image): docker compose run --rm tests
  snapshotPathTemplate: '{testDir}/{testFileDir}/__screenshots__/{testFileName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  captureGitInfo: { commit: true, diff: CI },
  use: {
    baseURL: env.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    // The shop registers a service worker. Requests it handles skip page.route, so mocks would silently stop
    // working: block it everywhere, and let tests/storage/service-worker.spec.ts opt in.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'], grepInvert: /@visual/ },
    // Screenshots are compared against Linux baselines (the CI image), so this project exists on Linux only
    // (CATALOG_ALL_PROJECTS: scripts/test-catalog.ts lists it everywhere; it never runs tests)
    ...(process.platform === 'linux' || process.env.CATALOG_ALL_PROJECTS
      ? [{ name: 'visual', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'], grep: /@visual/ }]
      : []),
    // Other engines run only the @cross subset; the full suite on every engine rarely finds more
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, dependencies: ['setup'], grep: /@cross/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, dependencies: ['setup'], grep: /@cross/ },
  ],
  webServer: env.startShop
    ? {
        command: 'npm run shop',
        url: `${env.baseURL}/api/health`,
        // Never reuse a running shop when bugs are injected: it might be the clean one
        reuseExistingServer: !CI && !process.env.BUGS,
        // /api/test/* hooks (e.g. expiring a session) are on by default in the demo shop
        env: { PORT: String(env.port) },
      }
    : undefined,
})
