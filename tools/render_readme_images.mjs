// Renders the README images from the mod's own drawing code, so they match what the
// app shows: the Voice Core in each Skill Tier's palette (animated SVG, READING state)
// and the HUD band with a sample subtitle. Run from the repo root with Node 24 or later:
//
//     node tools/render_readme_images.mjs
//
// Writes docs/images/hero.svg, core-raphael.svg, core-great-sage.svg, hud-raphael.svg, hud-great-sage.svg.
import { registerHooks } from 'node:module'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

// The mod imports its own files without an extension ('./look'); resolve those to .ts.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('.') && !/\.[cm]?[jt]sx?$/.test(spec)) {
      const file = fileURLToPath(new URL(spec + '.ts', ctx.parentURL))
      if (existsSync(file)) return next(pathToFileURL(file).href, ctx)
    }
    return next(spec, ctx)
  },
})

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const hooks = (f) => pathToFileURL(join(root, 'mod', 'hooks', f)).href
const { PALETTES } = await import(hooks('look.ts'))
const { sceneSvg } = await import(hooks('scene.ts'))
const { hudSvg } = await import(hooks('hud.ts'))

const out = join(root, 'docs', 'images')
mkdirSync(out, { recursive: true })

// The centered scene is 1920 x 1080 with the core at (960, 520): crop it with a new viewBox.
const crop = (svg, box, w, h) =>
  svg.replace(/^<svg([^>]*)>/, (_m, attrs) => `<svg${attrs.replace(/ (width|height|viewBox|preserveAspectRatio)="[^"]*"/g, '')} viewBox="${box}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">`)

// The HUD is drawn over the band's own dark ground in the app: give it that ground here.
const onGround = (svg, ground) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 64" width="960" height="64"><rect width="960" height="64" rx="8" fill="${ground}"/>${svg}</svg>`

const tiers = { raphael: 'gold', 'great-sage': 'teal' }
for (const [tier, palette] of Object.entries(tiers)) {
  const P = PALETTES[palette]
  const scene = sceneSvg(P, { mode: 'reading', layout: 'center', clock: 0 })
  if (tier === 'raphael') writeFileSync(join(out, 'hero.svg'), crop(scene, '0 60 1920 864', 1200, 540))
  writeFileSync(join(out, `core-${tier}.svg`), crop(scene, '440 0 1040 1040', 360, 360))
  const hud = hudSvg(P, {
    motion: true,
    mode: 'speaking',
    project: 'raphael-core',
    sub: { tag: tier === 'raphael' ? 'Report' : 'Affirmative', text: tier === 'raphael' ? 'Validation complete. All tests passed.' : 'Initiating codebase analysis.' },
    attention: false,
  })
  writeFileSync(join(out, `hud-${tier}.svg`), onGround(hud, P.ground[2]))
  console.log(tier, 'written')
}
