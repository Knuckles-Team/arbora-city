/**
 * @file vite.dev.config.ts
 * @description `pnpm dev`: the embed page on loopback with hot reload
 * (CITY-PACKAGE-R004.1). Without a host object the page plays alone; with
 * `CITY_DEV_HOST` set it loads `/host.js` from the dev host of
 * CITY-PACKAGE-R009.1 and proxies `/host.js` and `/api/` to it.
 */
// spec: CITY-PACKAGE-R004.1
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { guardArgvOrExit } from './scripts/dev-guard.mjs'

// A `--host` other than a loopback name exits 2 with DEV_HOST_NOT_LOOPBACK before any bind.
guardArgvOrExit(process.argv.slice(2))

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
const DEV_HOST = process.env.CITY_DEV_HOST

/** The headers of a cross-origin isolated page; the same list every host sends (docs/cross-origin-isolation.md). */
const ISOLATION_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

const TYPES: Record<string, string> = {
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ktx2': 'image/ktx2',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
}

// part of the open row CITY-ARCH-R020.10
/**
 * The isolation headers must ride every answer, revalidations included: Vite answers a
 * revalidated module with a bare 304, and WebKit refuses to load a module worker's
 * script whose revalidation lacks `Cross-Origin-Resource-Policy` — the sim worker dies
 * and the boot hangs. A `configureServer` middleware is installed before Vite's own
 * middlewares, so the three headers are set on every response, 200 or 304.
 */
function isolationHeaders(): Plugin {
  return {
    name: 'arbora-city-isolation-headers',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        for (const [name, value] of Object.entries(ISOLATION_HEADERS)) res.setHeader(name, value)
        next()
      })
    },
  }
}

/** Serve the files under `dir` at the URL prefix `prefix`, refusing any path outside `dir`. */
function serveDir(prefix: string, dir: string): Plugin {
  return {
    name: `arbora-city-serve${prefix.replaceAll('/', '-')}`,
    configureServer(server) {
      server.middlewares.use(prefix, (req, res, next) => {
        const path = decodeURIComponent((req.url ?? '/').split('?')[0])
        const file = normalize(join(dir, path))
        if (!file.startsWith(dir + sep)) {
          next()
          return
        }
        if (!existsSync(file) || !statSync(file).isFile()) {
          res.statusCode = 404
          res.end()
          return
        }
        res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
        for (const [name, value] of Object.entries(ISOLATION_HEADERS)) res.setHeader(name, value)
        createReadStream(file).pipe(res)
      })
    },
  }
}

// spec: CITY-PACKAGE-R009.1
/** In dev-host mode, load `/host.js` before the module script so the host object exists at boot. */
function devHostScript(): Plugin {
  return {
    name: 'arbora-city-dev-host-script',
    transformIndexHtml(html) {
      if (!DEV_HOST) return html
      return html.replace('<script type="module"', '<script src="/host.js"></script>\n  <script type="module"')
    },
  }
}

export default defineConfig({
  root: resolve(ROOT, 'src/embed'),
  publicDir: false,
  plugins: [
    isolationHeaders(),
    // The built upstream engines and their lock, for the browser proofs of CITY-ARCH-R020.8 (`node scripts/copy-upstream.mjs`).
    serveDir('/city-kit/upstream', resolve(ROOT, 'dist/upstream')),
    serveDir('/city-kit', resolve(ROOT, process.env.CITY_KIT_OUT ?? 'build/kit')),
    // The planet module of `pnpm run planet:build`.
    serveDir('/planet-engine', resolve(ROOT, 'public/planet-engine')),
    devHostScript(),
  ],
  // A dependency the first page does not import is found only when a later page needs it, and Vite then re-optimizes and
  // reloads the page under the test that is navigating. Listing it here pre-bundles it at server start.
  optimizeDeps: {
    include: [
      'jolt-physics/wasm', 'jolt-physics/wasm-multithread', 'recast-navigation', 'recast-navigation/generators',
      'three/tsl', 'three/webgpu', 'three/examples/jsm/libs/meshopt_decoder.module.js', 'three/examples/jsm/loaders/GLTFLoader.js',
      'three/examples/jsm/loaders/KTX2Loader.js', 'three/examples/jsm/objects/Sky.js',
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    hmr: { host: '127.0.0.1' },
    fs: { allow: [ROOT] },
    // Cross-origin isolation, so the page may run the threaded Jolt module (CITY-ARCH-R020.10, docs/cross-origin-isolation.md).
    headers: ISOLATION_HEADERS,
    proxy: DEV_HOST
      ? {
          '/host.js': { target: DEV_HOST, changeOrigin: false },
          '/api/': { target: DEV_HOST, changeOrigin: false },
        }
      : undefined,
  },
})
