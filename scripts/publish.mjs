// Copies the built site into the repo root, which GitHub Pages serves.
// Replaces index.html and site-assets/; every other root file (PDFs etc.) is kept.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const root = fileURLToPath(new URL('..', import.meta.url))

if (!existsSync(`${dist}/index.html`)) throw new Error('No build found. Run npm run build first.')

rmSync(`${root}/site-assets`, { recursive: true, force: true })
cpSync(dist, root, { recursive: true, filter: source => !source.endsWith('.DS_Store') })
console.log('Copied the new site to the repo root. Review, commit and push to go live.')
