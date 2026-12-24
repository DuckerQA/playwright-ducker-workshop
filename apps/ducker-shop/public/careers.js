// Careers: the salary bands table comes from the API, so HR can change a band without a deploy
const flags = JSON.parse(document.getElementById('careers-bugs').textContent)
const body = document.getElementById('bands-body')
const statusEl = document.getElementById('bands-status')

async function loadBands() {
  statusEl.textContent = tr('Loading salary bands…')
  const response = await fetch('/api/salary-bands')
  if (!response.ok) {
    statusEl.textContent = tr('Salary bands are not available right now.')
    return
  }
  const bands = await response.json()
  // Seeded bug: an off-by-one in the loop drops the last band
  const shown = hasBug(flags, 'salary-bands-drops-last') ? bands.slice(0, -1) : bands
  body.replaceChildren(
    ...shown.map((band) => {
      const row = document.createElement('tr')
      // The role is a code (ENGINEER); English shows it as it is, other languages the word
      for (const value of [tr(String(band.role)), band.country, band.min, band.max, band.currency]) {
        const cell = document.createElement('td')
        cell.textContent = String(value)
        row.append(cell)
      }
      return row
    }),
  )
  statusEl.textContent = tr('{n} salary bands', { n: shown.length })
}

loadBands()
