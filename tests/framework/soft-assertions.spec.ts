import { test, expect } from '@fixtures'

// @demo: proof for the stop-writing-helpers article. A failed expect.soft() fails the test without any final
// check, and the test keeps running after it. It checks Playwright, not the shop.
test.describe('Soft assertions', { tag: '@demo' }, () => {
  test.describe.configure({ mode: 'serial' })
  let errorsAtTheEnd = -1

  // test.fail(): if two failed soft assertions did not fail the test, this test would fail
  test('failed soft assertions fail the test without a final check...', () => {
    test.fail()

    expect.soft('editor', 'first wrong field').toBe('admin')
    expect.soft('Debug Duck', 'second wrong field').toBe('Classic Duck')

    errorsAtTheEnd = test.info().errors.length
  })

  test('...and the test kept going after them, recording both', () => {
    expect(errorsAtTheEnd).toBe(2)
  })
})
