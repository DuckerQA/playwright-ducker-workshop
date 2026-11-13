import { test, expect } from '@fixtures'

test.describe('Live stock over WebSocket', () => {
  test('the snapshot from the server drives the stock labels', async ({ page, dealsPage }) => {
    // The server sends the snapshot the moment the socket opens: attach the frame listener
    // before navigating, or the first frame is gone before the test starts listening
    const frames: unknown[] = []
    page.on('websocket', (ws) => {
      if (ws.url().endsWith('/ws/stock'))
        ws.on('framereceived', (frame) => frames.push(JSON.parse(String(frame.payload))))
    })

    await dealsPage.goto()

    await expect.poll(() => frames[0]).toMatchObject({ type: 'snapshot', stock: { pirate: 0, debug: 3 } })
    await expect(dealsPage.deal('Pirate Duck').stock).toHaveText('Sold out')
    await expect(dealsPage.deal('Debug Duck').stock).toHaveText('Only 3 left')
    await expect(dealsPage.deal('Classic Duck').stock).toHaveText('In stock')
  })

  test('a pushed update to 0 shows "Sold out" (mocked socket)', async ({ page, dealsPage }) => {
    let push!: (message: object) => void
    // routeWebSocket replaces the server: the test decides what the page receives and when
    await page.routeWebSocket('**/ws/stock', (ws) => {
      push = (message) => ws.send(JSON.stringify(message))
      push({ type: 'snapshot', stock: { classic: 12, debug: 3, pirate: 9, astronaut: 7 } })
    })

    await dealsPage.goto()
    await expect(dealsPage.deal('Debug Duck').stock).toHaveText('Only 3 left')

    push({ type: 'update', productId: 'debug', stock: 0 })
    await expect(dealsPage.deal('Debug Duck').stock).toHaveText('Sold out')
  })
})
