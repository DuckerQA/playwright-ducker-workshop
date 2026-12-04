// Export jobs run on the server. The UI confirms the request at once and polls until the file is ready.
const statusEl = document.getElementById('export-status')
const downloads = document.getElementById('export-downloads')
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function requestExport(format) {
  const response = await fetch('/api/exports', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ format }),
  })
  if (!response.ok) {
    statusEl.textContent = 'Export failed. Please try again.'
    return
  }
  let job = await response.json()
  statusEl.textContent = 'Export requested'
  // Poll for up to 30 s; a failed status check ends the wait instead of looping forever
  for (let attempt = 0; job.status !== 'completed'; attempt++) {
    const poll = attempt < 60 && (await wait(500), await fetch(`/api/exports/${job.id}`).catch(() => null))
    if (!poll?.ok) {
      statusEl.textContent = 'Export failed. Please try again.'
      return
    }
    job = await poll.json()
  }
  const label = format.toUpperCase()
  statusEl.textContent = `Your ${label} export is ready`
  const item = document.createElement('li')
  const link = document.createElement('a')
  link.href = job.downloadUrl
  link.download = ''
  link.textContent = `Download ${label} export`
  item.append(link)
  downloads.append(item)
}

for (const button of document.querySelectorAll('[data-export]')) {
  button.addEventListener('click', () => void requestExport(button.dataset.export))
}
