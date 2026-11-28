import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/** Copy the embed page next to the bundle. */
function embedPage(): Plugin {
  return {
    name: 'arbora-city-embed-page',
    writeBundle() {
      mkdirSync(resolve('dist/embed'), { recursive: true })
      copyFileSync(resolve('src/embed/index.html'), resolve('dist/embed/index.html'))
    },
  }
}

export default defineConfig({
  publicDir: false,
  plugins: [embedPage()],
  build: {
    outDir: 'dist/embed',
    emptyOutDir: true,
    target: 'es2023',
    sourcemap: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve('src/embed/main.ts'),
      formats: ['es'],
      fileName: () => 'arbora-city.js',
      cssFileName: 'arbora-city',
    },
    rollupOptions: {
      output: { codeSplitting: false },
    },
  },
})
