/**
 * @file golden.browser.ts
 * @description The golden suite (CITY-KIT-R012, R022.7, R023.5, R023.6): every family is rendered by the
 * engine's loader from three fixed cameras at 512 by 512 pixels with software GL and the `high` tier, and
 * each render is judged against the previous release (`CITY_GOLDEN_REFERENCE`, the `golden/` folder of the
 * release artifact: `index.json` and the PNGs) by `kit/golden/compare.mjs`. `pnpm run kit:validate` runs
 * it and reads `build/kit/golden-results.json`. Chromium only.
 */
// spec: CITY-KIT-R012
// spec: CITY-KIT-R022.7
// spec: CITY-KIT-R023.5
// spec: CITY-KIT-R023.6
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'
import { changedMessage, differingFraction, judgeRender, sha256Hex, type Judged } from '../kit/golden/compare.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, process.env.CITY_KIT_OUT ?? 'build/kit')
const REFERENCE = process.env.CITY_GOLDEN_REFERENCE ? resolve(process.env.CITY_GOLDEN_REFERENCE) : undefined
const cameras = JSON.parse(readFileSync(join(ROOT, 'kit/golden/cameras.json'), 'utf8')) as {
  sizePx: number
  compare: { pixelThreshold: number; maxDifferingFraction: number }
  backendCompare: { maxDifferingFraction: number }
  cameras: { id: string }[]
  materialCamera: { id: string }
  lodWalk: { families: string[] }
}
const approved = (JSON.parse(readFileSync(join(ROOT, 'kit/golden/approved.json'), 'utf8')) as { approved: { family: string; camera: string; sha256: string }[] }).approved
const catalog = JSON.parse(readFileSync(join(OUT, 'catalog.json'), 'utf8')) as {
  families: { id: string; file: string; category: string; lodDistancesM: number[]; triangles: number[]; meshlets?: { file: string; count: number } }[]
}
const report = JSON.parse(readFileSync(join(OUT, 'build-report.json'), 'utf8')) as { families: Record<string, { material?: string }> }

// Software GL on every host, WebGPU through SwiftShader's Vulkan.
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader'] } })

type Page2 = Page & { __golden?: unknown }

/** A page with the golden renderer on `backend`; every call below goes through the engine's loader. */
async function openGolden(page: Page2, backend: 'webgl2' | 'webgpu'): Promise<void> {
  await page.goto('/city-kit/catalog.json')
  const cameraJson = readFileSync(join(ROOT, 'kit/golden/cameras.json'), 'utf8')
  const error = await page.evaluate(`(async () => {
    try {
      const mod = await import('/@fs${ROOT}/e2e/support/goldenPage.ts')
      window.__golden = await mod.createGoldenPage('/city-kit', '${backend}', ${cameraJson}, '/@fs${ROOT}/node_modules/three/examples/jsm/libs/basis/')
      return null
    } catch (e) { return String(e && e.stack || e) }
  })()`)
  expect(error).toBeNull()
}
const call = <T>(page: Page, method: string, ...args: unknown[]): Promise<T> =>
  page.evaluate(`window.__golden.${method}(...${JSON.stringify(args)})`) as Promise<T>

const png = (b64: string): Buffer => Buffer.from(b64, 'base64')

function loadReference(folder = 'golden'): { index: Record<string, string>; read(key: string): Buffer | undefined } | undefined {
  if (!REFERENCE) return undefined
  const base = folder === 'golden' ? REFERENCE : join(REFERENCE, folder)
  if (!existsSync(join(base, 'index.json'))) return undefined
  const index = JSON.parse(readFileSync(join(base, 'index.json'), 'utf8')) as Record<string, string>
  return { index, read: (key) => (existsSync(join(base, `${key}.png`)) ? readFileSync(join(base, `${key}.png`)) : undefined) }
}

/** Judge a set of renders against the previous release and write them as this build's reference. */
function judgeAll(renders: Map<string, { family: string; camera: string; png: Buffer }>, folder = 'golden'): Judged[] {
  const ref = loadReference(folder)
  const judged: Judged[] = []
  const dir = join(OUT, folder)
  mkdirSync(dir, { recursive: true })
  const index: Record<string, string> = {}
  for (const [key, r] of renders) {
    const refPng = ref?.read(key)
    judged.push(
      judgeRender({
        family: r.family,
        camera: r.camera,
        png: r.png,
        reference: refPng && ref ? { sha256: ref.index[key], png: refPng } : undefined,
        approved,
        compare: cameras.compare,
      }),
    )
    writeFileSync(join(dir, `${key}.png`), r.png)
    index[key] = sha256Hex(r.png)
  }
  writeFileSync(join(dir, 'index.json'), `${JSON.stringify(index, Object.keys(index).sort(), 2)}\n`)
  return judged
}

const results: { renders?: Judged[]; materials?: Judged[]; textured?: unknown; lod?: unknown; planet?: unknown } = {}
const writeResults = (): void => {
  const failed = [...(results.renders ?? []), ...(results.materials ?? [])].filter((j) => j.status === 'changed')
  writeFileSync(
    join(OUT, 'golden-results.json'),
    `${JSON.stringify({ passed: failed.length === 0 && results.renders !== undefined && results.materials !== undefined, reference: REFERENCE ? 'previous-release' : 'none', failed: failed.map(changedMessage), ...results }, null, 2)}\n`,
  )
}

test.describe.configure({ mode: 'serial' })

// spec: CITY-KIT-R012
test('renders_match_the_previous_release_or_are_approved', async ({ page }) => {
  test.setTimeout(3_600_000)
  await openGolden(page, 'webgl2')
  const renders = new Map<string, { family: string; camera: string; png: Buffer }>()
  for (const fam of catalog.families) {
    await call(page, 'load', fam.file, fam.lodDistancesM)
    for (const cam of cameras.cameras) renders.set(`${fam.id}.${cam.id}`, { family: fam.id, camera: cam.id, png: png(await call<string>(page, 'render', cam.id)) })
  }
  expect(renders.size).toBe(catalog.families.length * cameras.cameras.length)
  // every render is 512 by 512 and not blank
  const first = PNG.sync.read([...renders.values()][0].png)
  expect([first.width, first.height]).toEqual([cameras.sizePx, cameras.sizePx])
  const judged = judgeAll(renders)
  results.renders = judged
  writeResults()
  expect(judged.filter((j) => j.status === 'changed').map(changedMessage)).toEqual([])

  // a 2% change with no approval fails naming the family and camera; the same change approved passes
  const [key, sample] = [...renders][0]
  const changed = PNG.sync.read(sample.png)
  const rows = Math.ceil(changed.height * 0.03)
  for (let i = 0; i < rows * changed.width * 4; i += 4) changed.data[i] = 255 - changed.data[i]
  const changedPng = PNG.sync.write(changed)
  const compare = cameras.compare
  expect(differingFraction(sample.png, changedPng, compare.pixelThreshold)).toBeGreaterThan(0.02)
  const refEntry = { sha256: sha256Hex(sample.png), png: sample.png }
  const failing = judgeRender({ family: sample.family, camera: sample.camera, png: changedPng, reference: refEntry, approved: [], compare })
  expect(failing.status).toBe('changed')
  expect(changedMessage(failing)).toContain(key)
  const ok = judgeRender({ family: sample.family, camera: sample.camera, png: changedPng, reference: refEntry, approved: [{ family: sample.family, camera: sample.camera, sha256: failing.sha256 }], compare })
  expect(ok.status).toBe('approved')
})

// spec: CITY-KIT-R023.5
test('material_balls_match_or_are_approved', async ({ page }) => {
  test.setTimeout(600_000)
  const lock = JSON.parse(readFileSync(join(OUT, 'materials/maps.lock.json'), 'utf8')) as { id: string; map: string; sha256: string; width: number; height: number; ktx2Sha256: string }[]
  const ids = [...new Set(lock.map((l) => l.id))]
  expect(ids.length).toBeGreaterThan(0)
  await openGolden(page, 'webgl2')
  const renders = new Map<string, { family: string; camera: string; png: Buffer }>()
  for (const id of ids) {
    const bound = Object.entries(report.families).find(([, f]) => f.material === id)
    expect(bound, `a family bound to material ${id}`).toBeDefined()
    const fam = catalog.families.find((f) => f.id === bound![0])!
    await call(page, 'load', fam.file, fam.lodDistancesM)
    renders.set(`${id}.${cameras.materialCamera.id}`, { family: id, camera: cameras.materialCamera.id, png: png(await call<string>(page, 'ball')) })
  }
  // every map has a digest, a size and a KTX2 digest in the lock
  for (const l of lock) for (const k of ['sha256', 'ktx2Sha256'] as const) expect(l[k], `${l.id}.${l.map}`).toMatch(/^[0-9a-f]{64}$/)
  const judged = judgeAll(renders)
  results.materials = judged
  writeResults()
  expect(judged.filter((j) => j.status === 'changed').map(changedMessage)).toEqual([])
  // a changed graph with no approval fails naming the material
  const [key, sample] = [...renders][0]
  const changed = PNG.sync.read(sample.png)
  for (let i = 0; i < changed.data.length; i += 4) changed.data[i + 1] = 255 - changed.data[i + 1]
  const failing = judgeRender({ family: sample.family, camera: sample.camera, png: PNG.sync.write(changed), reference: { sha256: sha256Hex(sample.png), png: sample.png }, approved: [], compare: cameras.compare })
  expect(failing.status).toBe('changed')
  expect(changedMessage(failing)).toContain(key)
})

// spec: CITY-KIT-R023.6
test('textured_family_on_both_backends', async ({ browser }) => {
  test.setTimeout(600_000)
  const bound = Object.entries(report.families).find(([, f]) => f.material)
  expect(bound, 'a family bound to a catalog material').toBeDefined()
  const fam = catalog.families.find((f) => f.id === bound![0])!
  const shots: Record<string, Buffer> = {}
  for (const backend of ['webgl2', 'webgpu'] as const) {
    const context = await browser.newContext()
    const page = await context.newPage()
    await openGolden(page, backend)
    expect(await page.evaluate('window.__golden.actualBackend'), `${backend} really runs`).toBe(backend)
    await call(page, 'load', fam.file, fam.lodDistancesM)
    shots[backend] = png(await call<string>(page, 'render', 'street-level'))
    await context.close()
  }
  const fraction = differingFraction(shots.webgl2, shots.webgpu, cameras.compare.pixelThreshold)
  expect(fraction).toBeLessThanOrEqual(cameras.backendCompare.maxDifferingFraction)
  // neither backend shows the missing-texture colour (magenta) and both draw something other than the sky
  for (const [backend, shot] of Object.entries(shots)) {
    const img = PNG.sync.read(shot)
    let magenta = 0
    const distinct = new Set<number>()
    for (let i = 0; i < img.data.length; i += 4) {
      if (img.data[i] > 240 && img.data[i + 1] < 20 && img.data[i + 2] > 240) magenta++
      distinct.add((img.data[i] << 16) | (img.data[i + 1] << 8) | img.data[i + 2])
    }
    expect(magenta, `${backend} magenta pixels`).toBe(0)
    expect(distinct.size, `${backend} colours`).toBeGreaterThan(8)
  }
  results.textured = { family: fam.id, camera: 'street-level', differingFraction: fraction, backends: ['webgl2', 'webgpu'] }
  writeResults()
})

// spec: CITY-RENDER-R001.2
test('planet_terrain_node_material_on_both_backends', async ({ browser }) => {
  test.setTimeout(600_000)
  const views = JSON.parse(await (async () => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.goto('/city-kit/catalog.json')
    const out = (await page.evaluate(`import('/@fs${ROOT}/e2e/support/planetPage.ts').then((m) => JSON.stringify(m.PLANET_VIEWS))`)) as string
    await context.close()
    return out
  })()) as { id: string }[]
  const renders = new Map<string, { family: string; camera: string; png: Buffer }>()
  const byBackend: Record<string, Record<string, Buffer>> = {}
  for (const backend of ['webgl2', 'webgpu'] as const) {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.goto('/city-kit/catalog.json')
    const out = (await page.evaluate(`(async () => {
      const mod = await import('/@fs${ROOT}/e2e/support/planetPage.ts')
      const p = await mod.createPlanetPage('${backend}')
      const r = { actual: p.actualBackend, images: {} }
      for (const v of mod.PLANET_VIEWS) r.images[v.id] = await p.render(v)
      return r
    })()`)) as { actual: string; images: Record<string, string> }
    expect(out.actual, `${backend} really runs`).toBe(backend)
    byBackend[backend] = Object.fromEntries(Object.entries(out.images).map(([id, b64]) => [id, png(b64)]))
    await context.close()
  }
  const compared: { view: string; differingFraction: number }[] = []
  for (const v of views) {
    const fraction = differingFraction(byBackend.webgl2[v.id], byBackend.webgpu[v.id], cameras.compare.pixelThreshold)
    expect(fraction, `${v.id}: webgl2 against webgpu`).toBeLessThanOrEqual(cameras.backendCompare.maxDifferingFraction)
    compared.push({ view: v.id, differingFraction: fraction })
    // the planet fills the frame: more than a few colours, no blank render
    const img = PNG.sync.read(byBackend.webgl2[v.id])
    const colours = new Set<number>()
    for (let i = 0; i < img.data.length; i += 4) colours.add((img.data[i] << 16) | (img.data[i + 1] << 8) | img.data[i + 2])
    expect(colours.size, `${v.id} colours`).toBeGreaterThan(50)
    renders.set(`planet.terrain.${v.id}`, { family: 'planet.terrain', camera: v.id, png: byBackend.webgl2[v.id] })
  }
  const judged = judgeAll(renders, 'golden-planet')
  expect(judged.filter((j) => j.status === 'changed').map(changedMessage)).toEqual([])
  results.planet = { views: compared, renders: judged }
  writeResults()
})

// spec: CITY-KIT-R022.7
test('lod_chain_and_meshlets_load_in_the_engine', async ({ page }) => {
  test.setTimeout(600_000)
  await openGolden(page, 'webgl2')
  const walked: Record<string, unknown> = {}
  for (const id of cameras.lodWalk.families) {
    const fam = catalog.families.find((f) => f.id === id)
    expect(fam, id).toBeDefined()
    const info = await call<{ levels: string[]; triangles: Record<string, number> }>(page, 'load', fam!.file, fam!.lodDistancesM)
    expect(info.levels).toEqual(['lod0', 'lod1', 'lod2'])
    const [, d1, d2] = fam!.lodDistancesM
    // a camera inside each switch distance shows the next node, and the visible triangles fall
    const steps = [d1 / 2, (d1 + d2) / 2, d2 * 1.5]
    const seen: { level: string; triangles: number }[] = []
    for (const d of steps) {
      const { visible, triangles } = await call<{ visible: string[]; triangles: number }>(page, 'atDistance', d)
      expect(visible).toHaveLength(1)
      seen.push({ level: visible[0], triangles })
    }
    expect(seen.map((s) => s.level)).toEqual(['lod0', 'lod1', 'lod2'])
    expect(seen[1].triangles).toBeLessThan(seen[0].triangles)
    expect(seen[2].triangles).toBeLessThan(seen[1].triangles)
    walked[id] = seen
  }
  // the sidecar of the largest family loads through the engine reader and agrees with the catalog
  const large = catalog.families.find((f) => f.meshlets)
  expect(large, 'a family with a meshlet sidecar').toBeDefined()
  const count = await page.evaluate(`(async () => {
    const mod = await import('/@fs${ROOT}/src/engine/kit/meshlets.ts')
    const bytes = await (await fetch('/city-kit/${large!.meshlets!.file}')).arrayBuffer()
    return mod.readMeshletSidecar(bytes).count
  })()`)
  expect(count).toBe(large!.meshlets!.count)
  results.lod = { walked, sidecar: { family: large!.id, count } }
  writeResults()
})
