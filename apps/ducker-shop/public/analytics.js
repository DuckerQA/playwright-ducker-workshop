// Sends the event embedded by the page. `keepalive` lets the request outlive the page, like sendBeacon.
// (sendBeacon with a Blob body is invisible to request.postData() in Playwright's Chromium.)
// A block, not top-level consts: the script must be safe to include twice.
{
  const event = document.getElementById('analytics-event')
  if (event) {
    void fetch('/api/analytics', {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: event.textContent,
    })
  }
}
