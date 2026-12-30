import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url))
const OUT = resolve(ROOT, 'dist/world')

export default {
  root: ROOT,
  base: './',
  publicDir: resolve(ROOT, 'public'),
  worker: { format: 'es' },
  plugins: [{
    name: 'arbora-city-world-root',
    closeBundle() {
      const page = readFileSync(resolve(OUT, 'universe-preview/index.html'), 'utf8')
      const rootPage = page
        .replaceAll('src="../', 'src="./')
        .replaceAll('href="../', 'href="./')
      mkdirSync(OUT, { recursive: true })
      writeFileSync(resolve(OUT, 'index.html'), rootPage)
      rmSync(resolve(OUT, 'universe-preview'), { recursive: true, force: true })
    },
  }],
  build: {
    outDir: OUT,
    emptyOutDir: true,
    target: 'es2023',
    rollupOptions: {
      input: { world: resolve(ROOT, 'universe-preview/index.html') },
    },
  },
}
