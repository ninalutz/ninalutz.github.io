import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { contentPlugin } from './scripts/content-plugin'

const repo = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  // The page template is src/index.html. The index.html in the repo root is the
  // published build that GitHub Pages serves; don't edit it by hand.
  root: `${repo}src`,
  publicDir: `${repo}public`,
  // Relative URLs, so the build works from the domain root or any subfolder.
  base: './',
  // assetsDir is kept separate from the old site's assets/ folder.
  build: { outDir: `${repo}dist`, emptyOutDir: true, assetsDir: 'site-assets' },
  server: { fs: { allow: [repo] } },
  plugins: [contentPlugin(), react(), tailwindcss()],
})
