#!/usr/bin/env node
/**
 * `pnpm run perf:frame [-- --crowd 1400,2000,3000,4000 --seconds 20 --camera dense-core --software]`: the whole-frame measure on a real GPU
 * (CITY-PERF-R014.6). It starts the dev server, opens the demo city in Chromium with the GPU on and the frame-rate
 * limit off, adds a crowd of N instanced pedestrians to the live scene, and records the frame intervals and a CPU
 * profile for each size. It writes `build/bench/frame.json` and prints one line per size. It needs a display
 * (`DISPLAY`) and refuses `FRAME_NO_GPU` when the browser reports a software renderer. With `--software` it runs
 * headless on a host with no GPU; the numbers then compare only with other runs on the same host (CITY-PACKAGE-R014.4).
 * Every run starts from one fixed camera of `e2e/cameras.json` (`--camera`, default `dense-core`) and the report holds the host record.
 */
// spec: CITY-PERF-R014.6
// spec: CITY-PACKAGE-R014.4
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import { hostRecord } from './host-record.mjs'
import { SOFTWARE_GL_ARGS } from './software-gl.mjs'
import { checkAssertions, MARGIN, percentile, profileShares, recommendCap, SECTIONS, summarize, TARGET_P95_MS } from './perf-frame-stats.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The page side: patch the renderer once, add the crowd, expose the interval collector. Runs inside the browser. */
const installCrowd = async (count) => {
  // The city draws with the node renderer of three (WebGPURenderer on its WebGL2 backend); the entries are the ones the page loaded.
  const urls = performance.getEntriesByType('resource').map((e) => e.name)
  const WEBGPU = await import(/* @vite-ignore */ urls.find((n) => /deps\/three_webgpu\.js/.test(n)))
  const THREE = await import(/* @vite-ignore */ urls.find((n) => /deps\/three\.js/.test(n)))
  const state = { scene: null, mesh: null, intervals: [], crowdMs: [], renderMs: [], collecting: false }
  const proto = WEBGPU.WebGPURenderer.prototype
  const original = proto.render
  const phase = new Float32Array(count)
  const centre = { x: 0, z: 0 }
  const side = Math.ceil(Math.sqrt(Math.max(count, 1)))
  const __crowdUpdate = (t) => {
    const a = state.mesh.instanceMatrix.array
    for (let i = 0; i < count; i++) {
      const gx = (i % side) - side / 2
      const gz = Math.floor(i / side) - side / 2
      const w = t * 0.0014 + phase[i]
      const o = i * 16
      a[o] = 1; a[o + 5] = 1; a[o + 10] = 1; a[o + 15] = 1
      a[o + 12] = centre.x + gx * 1.6 + Math.sin(w) * 0.6
      a[o + 13] = 0.85
      a[o + 14] = centre.z + gz * 1.6 + Math.cos(w) * 0.6
    }
    state.mesh.instanceMatrix.needsUpdate = true
  }
  // The city's scene is the first one with many objects; the renderer also draws small helper scenes (sky, passes).
  const MAIN_SCENE_OBJECTS = 100
  const countObjects = (scene) => {
    let n = 0
    scene.traverse(() => n++)
    return n
  }
  // The node renderer calls `render` again for its own passes (shadow, bloom); only the outermost call of a frame updates the crowd and is timed.
  let depth = 0
  proto.render = function patched(scene, camera) {
    if (!state.scene && scene.isScene && camera && countObjects(scene) >= MAIN_SCENE_OBJECTS) {
      state.scene = scene
      if (count > 0) {
        for (let i = 0; i < count; i++) phase[i] = (i * 2.399963) % (Math.PI * 2)
        const geometry = new THREE.CapsuleGeometry(0.24, 1.15, 3, 6)
        const material = new THREE.MeshStandardMaterial({ color: 0x8899aa })
        state.mesh = new THREE.InstancedMesh(geometry, material, count)
        state.mesh.frustumCulled = false
        const dir = new THREE.Vector3()
        camera.getWorldDirection(dir)
        const t = dir.y < -0.01 ? -camera.position.y / dir.y : 60
        centre.x = camera.position.x + dir.x * t
        centre.z = camera.position.z + dir.z * t
        scene.add(state.mesh)
      }
    }
    if (depth > 0) return original.apply(this, arguments)
    const t0 = performance.now()
    if (state.mesh) __crowdUpdate(t0)
    const t1 = performance.now()
    depth++
    try {
      return original.apply(this, arguments)
    } finally {
      depth--
      if (state.collecting) {
        state.crowdMs.push(t1 - t0)
        state.renderMs.push(performance.now() - t1)
      }
    }
  }
  let last = 0
  const loop = (now) => {
    if (state.collecting && last > 0) state.intervals.push(now - last)
    last = now
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
  state.census = () => {
    const c = { renderObjects: 0, meshes: 0, autoMatrixObjects: 0, shadowCasters: 0, materials: 0, objects: 0 }
    const mats = new Set()
    state.scene.traverse((o) => {
      c.objects++
      if (o.matrixAutoUpdate) c.autoMatrixObjects++
      if (o.isMesh || o.isLine || o.isPoints || o.isSprite) {
        c.renderObjects++
        if (o.isMesh) c.meshes++
        if (o.castShadow) c.shadowCasters++
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.add(m.uuid)
      }
    })
    c.materials = mats.size
    return c
  }
  window.__frameState = state
}

async function measure(browser, base, crowd, seconds, profile, quality, pose, software) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  try {
    await page.goto(`${base}/?seed=42&scenario=outage&quality=${quality}&profile=${profile}`)
    await page.waitForFunction(() => Boolean(window.arboraCityHandle), null, { timeout: 60_000 })
    // The fidelity seam exists once the first frame has compiled its programs; wait for it, not for a fixed time.
    await page.waitForFunction(() => Boolean(window.__cityFidelity) && window.arboraCityHandle.getPerf().programs > 0, null, { timeout: 180_000 })
    const gpu = await page.evaluate(() => window.__cityFidelity?.gpu() ?? 'unknown')
    if (!software && /swiftshader|llvmpipe|software|no-webgl/i.test(gpu)) throw new Error(`FRAME_NO_GPU: ${gpu}`)
    // The fixed camera of the run: every run of every size starts from this pose (CITY-PACKAGE-R014.4).
    await page.evaluate((p) => window.__cityFidelity.placeCamera(p), pose)
    await page.evaluate(installCrowd, crowd)
    await page.waitForTimeout(4000)
    // The frame intervals come from a pass without the profiler, which slows the page; the sections from a second pass with it.
    await page.evaluate(() => { window.__frameState.collecting = true })
    await page.waitForTimeout(seconds * 1000)
    await page.evaluate(() => { window.__frameState.collecting = false })
    const intervals = await page.evaluate(() => window.__frameState.intervals.splice(0))
    const calls = await page.evaluate(() => ({ crowdMs: window.__frameState.crowdMs.splice(0), renderMs: window.__frameState.renderMs.splice(0) }))
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Profiler.enable')
    await cdp.send('Profiler.setSamplingInterval', { interval: 100 })
    await cdp.send('Profiler.start')
    await page.evaluate(() => { window.__frameState.collecting = true })
    await page.waitForTimeout(Math.max(5, seconds / 2) * 1000)
    await page.evaluate(() => { window.__frameState.collecting = false })
    const { profile: cpu } = await cdp.send('Profiler.stop')
    const profiledFrames = (await page.evaluate(() => window.__frameState.intervals)).length
    const census = await page.evaluate(() => window.__frameState.census())
    const perf = await page.evaluate(() => window.arboraCityHandle.getPerf())
    const timed = { crowdUpdateMs: { p50: percentile(calls.crowdMs, 50), p95: percentile(calls.crowdMs, 95) }, renderCallMs: { p50: percentile(calls.renderMs, 50), p95: percentile(calls.renderMs, 95) } }
    return { crowd, gpu, drawCalls: perf.drawCalls, triangles: perf.triangles, census, ...timed, ...summarize(intervals, profileShares(cpu), profiledFrames) }
  } finally {
    await page.close()
  }
}

async function main() {
  const { values } = parseArgs({ options: { crowd: { type: 'string', default: '0,1400,2000,3000,4000' }, seconds: { type: 'string', default: '20' }, assert: { type: 'string', multiple: true, default: [] }, profile: { type: 'string', default: 'desktop' }, quality: { type: 'string', default: 'high' }, port: { type: 'string', default: '5197' }, camera: { type: 'string', default: 'dense-core' }, software: { type: 'boolean', default: false } } })
  const cameras = JSON.parse(readFileSync(join(ROOT, 'e2e/cameras.json'), 'utf8'))
  const chosen = cameras.find((c) => c.name === values.camera)
  if (!chosen) throw new Error(`FRAME_CAMERA_UNKNOWN: ${values.camera}; use one of ${cameras.map((c) => c.name).join(', ')}`)
  const pose = { position: [chosen.position.x, chosen.position.y, chosen.position.z], target: [chosen.target.x, chosen.target.y, chosen.target.z], fov: chosen.fov }
  const server = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--config', 'vite.dev.config.ts', '--port', values.port, '--strictPort'], { cwd: ROOT, stdio: 'ignore' })
  const base = `http://127.0.0.1:${values.port}`
  try {
    for (let i = 0; i < 240; i++) {
      if ((await fetch(base).catch(() => null))?.ok) break
      await new Promise((r) => setTimeout(r, 500))
    }
    const browser = await chromium.launch({ headless: values.software, args: values.software ? [...SOFTWARE_GL_ARGS, '--disable-frame-rate-limit', '--disable-gpu-vsync'] : ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync', '--enable-gpu-rasterization'] })
    const runs = []
    try {
      for (const crowd of values.crowd.split(',').map(Number)) {
        const run = await measure(browser, base, crowd, Number(values.seconds), values.profile, values.quality, pose, values.software)
        runs.push(run)
        const s = run.msPerFrame
        console.log(`crowd ${crowd} frames=${run.frames} p50=${run.p50Ms.toFixed(2)} ms p95=${run.p95Ms.toFixed(2)} ms | ms/frame ${SECTIONS.map((n) => `${n} ${s[n].toFixed(2)}`).join(' ')} | idle ${(run.idleShare * 100).toFixed(1)}% | objects ${run.census.renderObjects} auto-matrix ${run.census.autoMatrixObjects} casters ${run.census.shadowCasters} | draws ${run.drawCalls}`)
      }
    } finally {
      await browser.close()
    }
    const failures = runs.flatMap((run) => checkAssertions(run, values.assert).map((f) => ({ crowd: run.crowd, ...f })))
    const cap = recommendCap(runs)
    console.log(`target p95 ${TARGET_P95_MS.toFixed(2)} ms with a ${MARGIN * 100}% margin = ${(TARGET_P95_MS * (1 - MARGIN)).toFixed(2)} ms; highest crowd inside it: ${cap ?? 'none'}`)
    mkdirSync(join(ROOT, 'build/bench'), { recursive: true })
    for (const f of failures) console.log(`PERF_FRAME_ASSERTION_FAILED crowd ${f.crowd}: ${f.assertion} (measured ${Number(f.value).toFixed(3)})`)
    writeFileSync(join(ROOT, 'build/bench/frame.json'), `${JSON.stringify({ targetP95Ms: TARGET_P95_MS, margin: MARGIN, profile: values.profile, quality: values.quality, camera: values.camera, seed: 42, scenario: 'outage', host: hostRecord(runs[0]?.gpu), runs }, null, 2)}\n`)
    if (failures.length > 0) process.exitCode = 1
  } finally {
    server.kill()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
