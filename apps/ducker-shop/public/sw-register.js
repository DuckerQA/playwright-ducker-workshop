// Registers the service worker, passing it the client flags it reads
{
  const config = document.getElementById('sw-config').textContent
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(`/sw.js?config=${encodeURIComponent(config)}`).catch(() => {})
  }
}
