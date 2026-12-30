#!/usr/bin/env node
/**
 * Grow the material maps with our own engine (CITY-KIT-R026.2, CITY-KIT-R026.7).
 *
 *   node scripts/kit-grow-materials.mjs [--out build/kit] [--size 1024] [--pin]
 *
 * The caller chain: `growMaterials` here -> `planet-engine/tools/grow`
 * (the command line of the grow crate) -> `grow(recipe, sizePx)` in
 * `planet-engine/src/grow/mod.rs`. One recipe per committed
 * `kit/materials/<id>.recipe.json`. The tool grows height, albedo,
 * normal, roughness and occlusion into `grown.bin`, equal bytes on every
 * host; this script paints the three maps the kit ships —
 * `<id>_albedo.png`, `<id>_normal.png` and `<id>_orm.png` — into
 * `<out>/materials/raw/<id>/`. The ORM's red channel is the sky share
 * over 16 directions within 0.1 m of the height, its green the
 * roughness and its blue the metalness 0. Every byte is equal on every
 * host: the PNG rows are stored (uncompressed) deflate blocks, so no
 * compressor state ever reaches a digest. The digest of each map is
 * pinned in `kit/material-maps.json` with `grown: true` and no `url`, so
 * nothing is uploaded or downloaded; `--pin` writes the digests. A
 * recipe that never ends refuses `MATERIAL_GROW_TIMEOUT`: the engine's
 * own relaxation refuses it, and the tool ends the growth after 60 s
 * should the engine ever run long.
 */
// spec: CITY-KIT-R026.2
// spec: CITY-KIT-R026.7
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitError } from '../kit/lod.mjs'
import { pngSize } from '../kit/png.mjs'
import { ROOT } from './kit-tools.mjs'

const TOOL_DIR = join(ROOT, 'planet-engine', 'tools', 'grow')
const TOOL_BIN = join(TOOL_DIR, 'target', 'release', 'kit-grow')
const MAPS = ['albedo', 'normal', 'orm']

/** Build the tool once: the command line of the grow crate. */
function ensureTool() {
  if (existsSync(TOOL_BIN)) return
  const build = spawnSync('cargo', ['build', '--locked', '--release'], { cwd: TOOL_DIR, stdio: 'inherit' })
  if (build.status !== 0) throw new KitError('KIT_GROW_TOOL_BUILD_FAILED', { status: build.status })
}

/** The committed recipes of the kit, one per material that grows. */
export function growRecipes(materialsDir = join(ROOT, 'kit', 'materials')) {
  return readdirSync(materialsDir)
    .filter((name) => name.endsWith('.recipe.json'))
    .map((name) => join(materialsDir, name))
    .sort()
}

// spec: CITY-KIT-R026.7
// The 16 directions of the sky share: 8 azimuths at 45 degree steps under
// 2 elevations, 30 and 60 degrees. Every unit vector is a literal with at
// most one multiplication, so every host computes equal bytes.
const COS_30 = 0.8660254037844386
const SIN_30 = 0.5
const SIN_60 = 0.8660254037844386
const HALF_ROOT_2 = 0.7071067811865476
const AZIMUTHS = [
  [1, 0],
  [HALF_ROOT_2, HALF_ROOT_2],
  [0, 1],
  [-HALF_ROOT_2, HALF_ROOT_2],
  [-1, 0],
  [-HALF_ROOT_2, -HALF_ROOT_2],
  [0, -1],
  [HALF_ROOT_2, -HALF_ROOT_2],
]
// Per direction: the horizontal drift per metre of ray (ux, uy) and the rise per metre (vz).
const SKY_DIRECTIONS = AZIMUTHS.flatMap(([cx, cy]) => [
  [COS_30 * cx, COS_30 * cy, SIN_30],
  [0.5 * cx, 0.5 * cy, SIN_60],
])
const RAY_STEPS = 8
const REACH_M = 0.1
const EPS_M = 1e-6

/** Bilinear sample of the wrapped height field at float texel coordinates. */
function sampleHeight(height, n, fx, fy) {
  const x0 = Math.floor(fx)
  const y0 = Math.floor(fy)
  const tx = fx - x0
  const ty = fy - y0
  const xa = ((x0 % n) + n) % n
  const ya = ((y0 % n) + n) % n
  const xb = (xa + 1) % n
  const yb = (ya + 1) % n
  return height[ya * n + xa] * (1 - tx) * (1 - ty) + height[ya * n + xb] * tx * (1 - ty) + height[yb * n + xa] * (1 - tx) * ty + height[yb * n + xb] * tx * ty
}

/**
 * The sky share per texel as bytes: of the 16 directions, the share that
 * sees sky within 0.1 m of the height. A ray is blocked where the ground
 * rises above it. The wrapped sampling keeps the map tileable.
 */
function skyShare(height, n, sizePx, sizeM) {
  // The texel offset and the rise of every step of every ray, fixed once.
  const steps = SKY_DIRECTIONS.map(([ux, uy, vz]) =>
    Array.from({ length: RAY_STEPS }, (_, s) => {
      const d = ((s + 1) / RAY_STEPS) * REACH_M
      return [d * (sizePx / sizeM) * ux, d * (sizePx / sizeM) * uy, d * vz]
    }),
  )
  const out = new Uint8Array(n * n)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x
      const h = height[i]
      let open = 0
      for (const ray of steps) {
        let blocked = false
        for (const [dx, dy, rise] of ray) {
          if (sampleHeight(height, n, x + dx, y + dy) > h + rise + EPS_M) {
            blocked = true
            break
          }
        }
        if (!blocked) open++
      }
      out[i] = Math.round((open / SKY_DIRECTIONS.length) * 255)
    }
  }
  return out
}

// spec: CITY-KIT-R026.7
// The PNG writer: 8 bit RGB, one stored (uncompressed) deflate block per
// 65535 bytes, filter 0 per row. Nothing a compressor decides ever
// reaches the file, so the pinned digests are equal on every host.
const CRC_TABLE = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()

function crc32(buf) {
  let c = ~0
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return ~c >>> 0
}

function adler32(buf) {
  let a = 1
  let b = 0
  for (const v of buf) {
    a = (a + v) % 65521
    b = (b + a) % 65521
  }
  return ((b << 16) | a) >>> 0
}

function pngChunk(type, data) {
  const head = Buffer.alloc(12 + data.length)
  head.writeUInt32BE(data.length, 0)
  head.write(type, 4, 'ascii')
  data.copy(head, 8)
  head.writeUInt32BE(crc32(head.subarray(4, 8 + data.length)), 8 + data.length)
  return head
}

/** The zlib stream of stored blocks: header, the blocks, the adler32. */
function storedZlib(data) {
  // 0x78 0x01: deflate, 32 K window, no dictionary, and (0x78 * 256 + 0x01) % 31 = 0.
  const parts = [Buffer.from([0x78, 0x01])]
  for (let off = 0; off < data.length || off === 0; off += 65535) {
    const part = data.subarray(off, Math.min(off + 65535, data.length))
    const head = Buffer.alloc(5)
    head[0] = off + 65535 >= data.length ? 1 : 0
    head.writeUInt16LE(part.length, 1)
    head.writeUInt16LE((~part.length) & 0xffff, 3)
    parts.push(head, part)
    if (off + 65535 >= data.length) break
  }
  const sum = Buffer.alloc(4)
  sum.writeUInt32BE(adler32(data), 0)
  parts.push(sum)
  return Buffer.concat(parts)
}

/** Write one 8 bit RGB PNG of the given side from its row-major pixels. */
function writePng(file, side, rgb) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(side, 0)
  ihdr.writeUInt32BE(side, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  const stride = side * 3
  const rows = Buffer.alloc((stride + 1) * side)
  for (let y = 0; y < side; y++) {
    rows[y * (stride + 1)] = 0
    rgb.copy(rows, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  writeFileSync(file, Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', storedZlib(rows)), pngChunk('IEND', Buffer.alloc(0))]))
}

/**
 * The tile bound of one map's pixels: the largest step over the border
 * against the largest step inside. The map tiles when the border step is
 * no larger than the inside step.
 */
function tileStep(rgb, n, channels) {
  const at = (x, y, k) => rgb[(y * n + x) * channels + k]
  let inside = 0
  let border = 0
  for (let y = 0; y < n; y++) for (let x = 0; x < n - 1; x++) for (let k = 0; k < channels; k++) inside = Math.max(inside, Math.abs(at(x + 1, y, k) - at(x, y, k)))
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n; x++) for (let k = 0; k < channels; k++) inside = Math.max(inside, Math.abs(at(x, y + 1, k) - at(x, y, k)))
  for (let y = 0; y < n; y++) for (let k = 0; k < channels; k++) border = Math.max(border, Math.abs(at(0, y, k) - at(n - 1, y, k)))
  for (let x = 0; x < n; x++) for (let k = 0; k < channels; k++) border = Math.max(border, Math.abs(at(x, 0, k) - at(x, n - 1, k)))
  return { inside, border }
}

const sha = (b) => createHash('sha256').update(b).digest('hex')

/**
 * Grow every recipe into `<out>/materials/raw/<id>/`: the tool writes
 * `grown.bin` and `manifest.json` there, and this grows the three maps
 * the kit ships — albedo, normal and the ORM whose red is the sky share
 * of the height over 16 directions within 0.1 m, whose green is the
 * roughness and whose blue is the metalness 0. Every map answers to its
 * pin in `kit/material-maps.json` when a pin exists. Refuses
 * `MATERIAL_EXPORT_INCOMPLETE` { id, missing }, `MATERIAL_NOT_TILEABLE`
 * { id, map, step } and `MATERIAL_MAP_DIGEST` { id, map, expected,
 * actual }. Returns the per-material records.
 */
export function growMaterials({ root = ROOT, out = 'build/kit', sizePx = 1024, recipes = growRecipes(), manifestPath } = {}) {
  ensureTool()
  const outDir = resolve(root, out)
  mkdirSync(outDir, { recursive: true })
  const pinsFile = manifestPath ?? join(root, 'kit', 'material-maps.json')
  const pins = existsSync(pinsFile) ? JSON.parse(readFileSync(pinsFile, 'utf8')).maps : []
  const grown = {}
  for (const recipe of recipes) {
    const id = basename(recipe, '.recipe.json')
    const dir = join(outDir, 'materials', 'raw', id)
    mkdirSync(dir, { recursive: true })
    const run = spawnSync(TOOL_BIN, [recipe, dir, String(sizePx)], { encoding: 'utf8' })
    if (run.status !== 0) {
      const message = (run.stderr || run.stdout || '').trim()
      // The tool refuses a recipe that never ends with MATERIAL_GROW_TIMEOUT
      // and a malformed recipe with MATERIAL_RECIPE_INVALID.
      const code = message.startsWith('MATERIAL_GROW_TIMEOUT')
        ? 'MATERIAL_GROW_TIMEOUT'
        : message.startsWith('MATERIAL_RECIPE_INVALID')
          ? 'MATERIAL_RECIPE_INVALID'
          : 'KIT_GROW_FAILED'
      throw new KitError(code, { id, message })
    }
    const digest = run.stdout.trim()
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
    const n = manifest.sizePx
    const bin = readFileSync(join(dir, 'grown.bin'))
    if (bin.length !== n * n * 18) throw new KitError('MATERIAL_EXPORT_INCOMPLETE', { id, missing: [...MAPS] })
    // spec: CITY-KIT-R026.7
    // The five grown maps out of grown.bin: height (f32 LE), albedo and
    // normal (u8 RGB), roughness and occlusion (f32 LE), 18 bytes a texel.
    const height = new Float64Array(n * n)
    for (let i = 0; i < n * n; i++) height[i] = bin.readFloatLE(i * 4)
    const albedo = Buffer.from(bin.subarray(n * n * 4, n * n * 7))
    const normal = Buffer.from(bin.subarray(n * n * 7, n * n * 10))
    const sky = skyShare(height, n, n, manifest.sizeM)
    const orm = Buffer.alloc(n * n * 3)
    for (let i = 0; i < n * n; i++) {
      const rough = bin.readFloatLE(n * n * 10 + i * 4)
      orm[i * 3] = sky[i]
      orm[i * 3 + 1] = Math.min(255, Math.max(0, Math.round(rough * 255)))
      orm[i * 3 + 2] = 0
    }
    const files = { albedo: join(dir, `${id}_albedo.png`), normal: join(dir, `${id}_normal.png`), orm: join(dir, `${id}_orm.png`) }
    writePng(files.albedo, n, albedo)
    writePng(files.normal, n, normal)
    writePng(files.orm, n, orm)
    const missing = MAPS.filter((m) => {
      const size = pngSize(readFileSync(files[m]))
      return !size || size.width !== n || size.height !== n
    })
    if (missing.length) throw new KitError('MATERIAL_EXPORT_INCOMPLETE', { id, missing })
    const digests = {}
    for (const m of MAPS) {
      const bytes = readFileSync(files[m])
      const pixels = m === 'albedo' ? albedo : m === 'normal' ? normal : orm
      const { inside, border } = tileStep(pixels, n, 3)
      if (border > inside) throw new KitError('MATERIAL_NOT_TILEABLE', { id, map: m, step: border })
      digests[m] = sha(bytes)
      const e = pins.find((p) => p.id === id && p.map === m && p.grown === true)
      if (e && (bytes.length !== e.bytes || digests[m] !== e.sha256)) throw new KitError('MATERIAL_MAP_DIGEST', { id, map: m, expected: e.sha256, actual: digests[m] })
    }
    grown[id] = { id, generator: manifest.generator, sizePx: n, sizeM: manifest.sizeM, digest, dir, files, digests }
  }
  return grown
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // pnpm 10 passes the `--` of `pnpm run kit:grow-materials -- --pin` through to the script; accept and ignore a leading one.
  const args = process.argv.slice(2)
  if (args[0] === '--') args.shift()
  const { values } = parseArgs({
    args,
    options: {
      out: { type: 'string', default: 'build/kit' },
      size: { type: 'string', default: '1024' },
      pin: { type: 'boolean', default: false },
    },
  })
  try {
    const grown = growMaterials({ out: values.out, sizePx: Number(values.size) })
    // spec: CITY-KIT-R026.7 -- `--pin` writes the digests into
    // kit/material-maps.json: grown entries with no url, so nothing is
    // uploaded or downloaded.
    if (values.pin) {
      const manifestPath = join(ROOT, 'kit', 'material-maps.json')
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
      const kept = manifest.maps.filter((e) => !(e.grown === true && grown[e.id] !== undefined))
      for (const [id, g] of Object.entries(grown))
        for (const m of MAPS) kept.push({ id, map: m, file: `${id}_${m}.png`, grown: true, sha256: g.digests[m], bytes: readFileSync(g.files[m]).length })
      manifest.maps = kept
      writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
    }
    console.log(`kit:grow grown ${Object.keys(grown).length} materials`)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}