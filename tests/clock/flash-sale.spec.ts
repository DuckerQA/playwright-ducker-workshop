import { test, expect } from '@fixtures'

// The sale ends at midnight UTC for everyone. A countdown built on local time looks right on the developer's
// machine and is wrong for most of the world, so pin both the clock and the time zone.
const zones = [
  { timezoneId: 'America/New_York', note: 'UTC-5 in December' },
  { timezoneId: 'Asia/Tokyo', note: 'UTC+9' },
]

for (const { timezoneId, note } of zones) {
  test.describe(`Flash sale countdown in ${timezoneId} (${note})`, () => {
    test.use({ timezoneId })

    test('counts down to midnight UTC', async ({ page, dealsPage }) => {
      await page.clock.setFixedTime(new Date('2026-12-04T22:00:00Z'))
      await dealsPage.goto()

      await expect(page.getByRole('timer')).toHaveText('02:00:00')
    })
  })
}

test('the countdown ticks every second and starts over at midnight', async ({ page, dealsPage }) => {
  // install() keeps time flowing while the page loads; pauseAt() stops it at an exact moment
  await page.clock.install({ time: new Date('2026-12-04T23:59:00Z') })
  await dealsPage.goto()
  await page.clock.pauseAt(new Date('2026-12-04T23:59:58Z'))
  const timer = page.getByRole('timer')
  await expect(timer).toHaveText('00:00:02')

  // Fake time: three seconds pass instantly, and the test never waits for real ones
  await page.clock.runFor(1000)
  await expect(timer).toHaveText('00:00:01')
  // Midnight exactly: the next sale is 24 h away, but the timer must not show 24:00:00
  await page.clock.runFor(1000)
  await expect(timer).toHaveText('00:00:00')
  await page.clock.runFor(1000)
  await expect(timer).toHaveText('23:59:59')
})
