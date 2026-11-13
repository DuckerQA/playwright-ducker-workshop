// WCAG 2.2 contrast ratio from CSS colours like "rgb(29, 29, 27)" or "rgba(0, 0, 0, 0.5)".
// Opaque colours only: for transparent backgrounds compute the colour underneath yourself.

function channels(color: string) {
  const match = color.match(/rgba?\(([^)]+)\)/)
  if (!match) throw new Error(`Unsupported colour: ${color}`)
  const [r, g, b, a = 1] = match[1]!
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number)
  if (a !== 1) throw new Error(`Colour is not opaque: ${color}`)
  return [r!, g!, b!]
}

function luminance(color: string) {
  const [r, g, b] = channels(color).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

export function contrastRatio(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (light! + 0.05) / (dark! + 0.05)
}
