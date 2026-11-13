// Sends the event embedded by the page. `keepalive` lets the request outlive the page, like sendBeacon.
// (sendBeacon with a Blob body is invisible to request.postData() in Playwright's Chromium.)
const event = document.getElementById('analytics-event')
if (event) {
  void fetch('/api/analytics', {
    method: 'POST',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    body: event.textContent,
  })
}
