import { chmodSync, copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/** Copy the data files the `exports` map points at, and mark the bin executable. */
function packageFiles(): Plugin {
  return {
    name: 'arbora-city-package-files',
    writeBundle() {
      mkdirSync(resolve('dist/source'), { recursive: true })
      copyFileSync(resolve('src/source/operations.json'), resolve('dist/source/operations.json'))
      chmodSync(resolve('dist/bin/fetch-kit.js'), 0o755)
    },
  }
}

export default defineConfig({
  publicDir: false,
  // The threaded Jolt glue starts its own pool workers and uses top-level await, which only the module worker format allows.
  worker: { format: 'es', rollupOptions: { output: { codeSplitting: false } } },
  plugins: [packageFiles()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    target: 'es2023',
    sourcemap: false,
    minify: false,
    lib: {
      entry: {
        'engine/index': resolve('src/engine/index.ts'),
        'source/index': resolve('src/source/index.ts'),
        'engine/mapping/catalog': resolve('src/engine/mapping/catalog.ts'),
        'engine/mapping/coverage': resolve('src/engine/mapping/coverage.ts'),
        'engine/runtime/bugReport': resolve('src/engine/runtime/bugReport.ts'),
        'engine/runtime/replay': resolve('src/engine/runtime/replay.ts'),
        'source/scenario': resolve('src/source/scenario.ts'),
        'bin/fetch-kit': resolve('src/bin/fetch-kit.ts'),
      },
      formats: ['es'],
      cssFileName: 'engine/city',
    },
    rollupOptions: {
      external: [/^three(\/.*)?$/, /^zod(\/.*)?$/, /^node:/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
