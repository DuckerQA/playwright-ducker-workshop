import { defineConfig } from '@playwright/test'
import base from '../playwright.config'

// Labs reuse the main config (shop, fixtures, auth setup); only the test files differ
export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: process.env.LAB_FILE ?? '**/*.spec.ts',
  projects: [
    { name: 'setup', testDir: '../tests', testMatch: /setup\/.*\.setup\.ts/ },
    { name: 'labs', use: base.projects?.find((p) => p.name === 'chromium')?.use, dependencies: ['setup'] },
  ],
})
