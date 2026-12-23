import { test, expect } from '@fixtures'

// @demo: tracing started by hand, for one risky stretch instead of the whole test (the config records traces
// only on the first retry). Stop it in `finally`: a failing step would otherwise skip tracing.stop() and lose
// exactly the trace that was needed. Open it with `npx playwright show-trace <file>`.
test(
  'a trace recorded by hand is saved even when the test fails',
  { tag: '@demo' },
  async ({ context, dealsPage }, testInfo) => {
    const tracePath = testInfo.outputPath('deals-trace.zip')
    await context.tracing.start({ screenshots: true, snapshots: true })
    try {
      await dealsPage.goto()
      await expect(dealsPage.status).toHaveText('4 deals')
    } finally {
      await context.tracing.stop({ path: tracePath })
      await testInfo.attach('deals-trace', { path: tracePath, contentType: 'application/zip' })
    }
  },
)
