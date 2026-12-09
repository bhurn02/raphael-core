// Placeholder core for the Phase 1 pulse spike: a ring and a disc whose size
// and glow follow one level (0 to 1). Phase 2 replaces it with the launcher's
// Voice Core scene. Colors from rafael-launcher design/tokens.json.

export const SCENE = 'rafael-core-spike'

export function coreSvg(level: number): string {
  const l = Math.max(0, Math.min(1, level))
  const r = (60 + 50 * l).toFixed(1)
  const ring = (130 + 30 * l).toFixed(1)
  const glow = (0.25 + 0.6 * l).toFixed(2)
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="800" height="600" fill="#05080B"/>' +
    `<circle cx="400" cy="300" r="${ring}" fill="none" stroke="#3DFFE5" stroke-opacity="0.45" stroke-width="2"/>` +
    `<circle cx="400" cy="300" r="${r}" fill="#FFB31F" fill-opacity="${glow}"/>` +
    '<circle cx="400" cy="300" r="40" fill="#FFE9A8" fill-opacity="0.9"/>' +
    '</svg>'
  )
}
