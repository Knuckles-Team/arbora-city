import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/** Copy the embed page next to the bundle. */
function embedPage(): Plugin {
  return {
    name: 'arbora-city-embed-page',
    writeBundle() {
      mkdirSync(resolve('dist/embed'), { recursive: true })
      const page = readFileSync(resolve('src/embed/index.html'), 'utf8')
        .replace('./world.ts', './arbora-city.js')
        .replace('./host-buffer.ts', './host-buffer.js')
      writeFileSync(resolve('dist/embed/index.html'), page)
      // spec: CITY-PACKAGE-R001.5 -- the pre-load buffer is plain script body:
      // the module the dev page loads is emitted beside the built page as
      // host-buffer.js, loaded ahead of the bundle.
      writeFileSync(resolve('dist/embed/host-buffer.js'), readFileSync(resolve('src/embed/host-buffer.ts'), 'utf8'))
      // The planet module of `pnpm run planet:build`, which the page loads by a path beside itself.
      cpSync(resolve('public/planet-engine'), resolve('dist/embed/planet-engine'), { recursive: true })
    },
  }
}

export default defineConfig({
  // Relative, so the page finds its worker under any path a host serves it from.
  base: './',
  publicDir: false,
  worker: { format: 'es', rollupOptions: { output: { codeSplitting: false } } },
  plugins: [embedPage()],
  build: {
    outDir: 'dist/embed',
    emptyOutDir: true,
    target: 'es2023',
    sourcemap: false,
    lib: {
      entry: resolve('src/embed/world.ts'),
      formats: ['es'],
      fileName: () => 'arbora-city.js',
    },
    rollupOptions: {
      output: { codeSplitting: false },
    },
  },
})
