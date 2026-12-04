// Seeded-bug flags for the browser (loaded on every page by layout.ts, and by the service worker). With HIDE_BUGS=1 the page gets fnv1a(salt + name) tokens instead of
// bug names (see bugs.ts), so a blind tester can't read them from the page source.
function fnv1a(text) {
  let hash = 0x811c9dc5
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0), 0x01000193) >>> 0
  return hash.toString(36)
}

globalThis.hasBug = ({ salt, bugs }, bug) => bugs.includes(salt ? fnv1a(salt + bug) : bug)
