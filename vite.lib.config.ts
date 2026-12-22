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

/**
 * Vite writes a library's worker URL as a nested expression that a host's bundler skips. A host bundles or serves the
 * worker only when it can read the file name, so each one is written as the plain `new URL('<file>', import.meta.url)`.
 */
const NESTED_WORKER_URL = /new URL\(\s*\/\* @vite-ignore \*\/\s*new URL\((["'][^"']+["']),\s*import\.meta\.url\)\.href,\s*(?:["']{2}\s*\+\s*)?import\.meta\.url\s*\)/g

// spec: CITY-PACKAGE-R001.2
function hostReadableWorkerUrls(): Plugin {
  return {
    name: 'arbora-city-host-readable-worker-urls',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const plain = (code: string): string => code.replace(NESTED_WORKER_URL, 'new URL($1, import.meta.url)')
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') file.code = plain(file.code)
        else if (file.fileName.endsWith('.js')) file.source = plain(typeof file.source === 'string' ? file.source : new TextDecoder().decode(file.source))
      }
    },
  }
}

export default defineConfig({
  // Relative, so the worker URLs hold wherever a host serves the package.
  base: './',
  publicDir: false,
  // The threaded Jolt glue starts its own pool workers and uses top-level await, which only the module worker format allows.
  worker: { format: 'es', rollupOptions: { output: { codeSplitting: false } } },
  plugins: [packageFiles(), hostReadableWorkerUrls()],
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
