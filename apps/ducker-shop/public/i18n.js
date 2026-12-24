// UI strings for scripts: layout.ts embeds the page language's translations (none for English, where the key is
// the text). Loaded before every other script, so they can all call tr('Added to cart', { name }).
{
  const dict = JSON.parse(document.getElementById('i18n-data')?.textContent || '{}')
  globalThis.tr = (text, vars = {}) =>
    (dict[text] ?? text).replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match))
}
