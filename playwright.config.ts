import { defineConfig, devices } from '@playwright/test'
import { env } from './src/env'

const CI = !!process.env.CI
// Runs only in the Linux-only vision project (see projects)
const vision = /a11y\/vision\.spec\.ts/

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
  expect: {
    toHaveScreenshot: {
      // Visual baselines live next to the specs and are made on Linux only (the CI image): docker compose run --rm tests.
      // Here and not in snapshotPathTemplate, which would also move toMatchSnapshot and toMatchAriaSnapshot files.
      pathTemplate: '{testDir}/{testFileDir}/__screenshots__/{testFileName}/{arg}{ext}',
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // A fixed pixel budget for anti-aliasing noise. Per-element overrides: tests/visual/elements.visual.spec.ts
      maxDiffPixels: 100,
      // Hides what must never be compared (the seeded-bug banner): see the file
      stylePath: './tests/visual/screenshot.css',
    },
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
    // No trace in setup: a retry would record the admin password and TOTP being typed into the login form
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/, use: { trace: 'off' } },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      // @phone-only: tests that mean nothing on a desktop screen
      grepInvert: /@visual|@phone-only/,
      testIgnore: ['**/__lint-selftest__/**', vision],
    },
    // Screenshots are compared against Linux baselines (the CI image), so this project exists on Linux only
    // (CATALOG_ALL_PROJECTS: scripts/test-catalog.ts lists it everywhere; it never runs tests)
    ...(process.platform === 'linux' || process.env.CATALOG_ALL_PROJECTS
      ? [
          {
            name: 'visual',
            // Locked viewport: a different size is a different screenshot
            use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
            dependencies: ['setup'],
            grep: /@visual/,
          },
          // Vision deficiency emulation is CDP (Chromium only) and its screenshots have Linux baselines
          { name: 'vision', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'], testMatch: vision },
        ]
      : []),
    // Other engines run only the @cross subset: the journeys where engines differ (checkout, dates, cookies, layout)
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, dependencies: ['setup'], grep: /@cross/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, dependencies: ['setup'], grep: /@cross/ },
    // A phone preset, not a resized window: touch, isMobile and the phone's UA. Runs only the @mobile subset
    // (tests that also run on phones) plus @phone-only.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, dependencies: ['setup'], grep: /@mobile|@phone-only/ },
    // The same subset on an iPhone preset: WebKit with a phone's UA, touch and screen
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 15 Pro'] },
      dependencies: ['setup'],
      grep: /@mobile|@phone-only/,
    },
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
