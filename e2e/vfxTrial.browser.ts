/**
 * @file vfxTrial.browser.ts
 * @description CITY-RENDER-R011.2: one scene (heavy rain, 30 spark bursts, 4 smoke columns) drawn first by the
 * particle system of R009 and then by the catalog effects through the effect runtime, on `laptop` and on
 * `phone` at the 4 times CPU throttle. It writes `build/bench/vfx-trial.json` with every number and the verdict
 * `adopt` or `reject`, applying the fixed rule of the row. Chromium, software GL: the numbers are measured on the
 * host that runs the suite, which the JSON records.
 */
// spec: CITY-RENDER-R011.2
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { hostname, cpus } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync } from 'node:zlib'
import { expect, test } from '@playwright/test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOAK_MS = Number(process.env.VFX_SOAK_MS ?? 600_000)
const FRAMES = 600

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] } })

const percentile = (values: number[], p: number): number => {
  const s = [...values].sort((a, b) => a - b)
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))]
}

interface Numbers {
  frameP50: number
  frameP95: number
  passP95: number
  drawCalls: number
  peakLive: number
}
const summarize = (r: { frameMs: number[]; passMs: number[]; drawCalls: number; peakLive: number }): Numbers => ({
  // the first 60 frames warm the shader and the pools
  frameP50: percentile(r.frameMs.slice(60), 50),
  frameP95: percentile(r.frameMs.slice(60), 95),
  passP95: percentile(r.passMs.slice(60), 95),
  drawCalls: r.drawCalls,
  peakLive: r.peakLive,
})

/** The adoption rule of the row, applied to the measured numbers. */
export function verdict(m: {
  laptop: { effects: Numbers; particles: Numbers }
  phone: { effects: Numbers; particles: Numbers }
  brotliKiB: number
  soakHeapGrowthMiB: number
  webgpu: { effectsSupported: boolean; effects?: Numbers }
}): { verdict: 'adopt' | 'reject'; checks: Record<string, boolean> } {
  const webgpu = m.webgpu.effects
  const checks = {
    laptopFrameP50At8_3ms: m.laptop.effects.frameP50 <= 8.3,
    phoneFrameP95At33_4ms: m.phone.effects.frameP95 <= 33.4,
    laptopPassP95At0_8ms: m.laptop.effects.passP95 <= 0.8,
    laptopFrameP50Within0_5msOfParticles: Math.abs(m.laptop.effects.frameP50 - m.laptop.particles.frameP50) <= 0.5,
    drawCallsAtParticlesPlus4: m.laptop.effects.drawCalls <= m.laptop.particles.drawCalls + 4 && m.phone.effects.drawCalls <= m.phone.particles.drawCalls + 4,
    filesAt600KiBBrotli: m.brotliKiB <= 600,
    heapGrowthAt4MiB: m.soakHeapGrowthMiB <= 4,
    webgpuMeetsFirstThree: m.webgpu.effectsSupported && !!webgpu && webgpu.frameP50 <= 8.3 && webgpu.passP95 <= 0.8 && Math.abs(webgpu.frameP50 - m.laptop.particles.frameP50) <= 0.5,
  }
  return { verdict: Object.values(checks).every(Boolean) ? 'adopt' : 'reject', checks }
}

// spec: CITY-RENDER-R011.2
test('effect_runtime_against_particles', async ({ browser }) => {
  test.setTimeout(SOAK_MS + 1_800_000)
  const profiles = { laptop: { throttle: 1, size: 512, tier: 'mid' }, phone: { throttle: 4, size: 384, tier: 'low' } } as const
  const out: Record<string, { effects: Numbers; particles: Numbers }> = {}
  for (const [name, p] of Object.entries(profiles)) {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.goto('/city-kit/catalog.json?vfx=effect-runtime')
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.throttle })
    const particles = (await page.evaluate(`import('/@fs${ROOT}/e2e/support/particlePage.ts').then((m) => m.runParticles('webgl2', '${p.tier}', ${p.size}, ${FRAMES}))`)) as Parameters<typeof summarize>[0]
    const effects = (await page.evaluate(`import('/@fs${ROOT}/e2e/support/particlePage.ts').then((m) => m.runEffects(${p.size}, ${FRAMES}))`)) as Parameters<typeof summarize>[0]
    out[name] = { effects: summarize(effects), particles: summarize(particles) }
    await context.close()
  }

  // the WebGPU playback build: the particle system draws on WebGPU; the runtime refuses it
  const gpuContext = await browser.newContext()
  const gpuPage = await gpuContext.newPage()
  await gpuPage.goto('/city-kit/catalog.json?vfx=effect-runtime')
  const gpuParticles = (await gpuPage.evaluate(`import('/@fs${ROOT}/e2e/support/particlePage.ts').then((m) => m.runParticles('webgpu', 'mid', 512, ${FRAMES}))`)) as Parameters<typeof summarize>[0] & { backendActual: string }
  const refusal = await gpuPage.evaluate(`import('/@fs${ROOT}/src/engine/render/vfx/effectTrial.ts').then(async (m) => {
    try { await m.createEffectTrial({}, { search: '?vfx=effect-runtime', runtimeBase: '/x', effects: {}, backend: 'webgpu' }); return 'created' } catch (e) { return String(e.message) }
  })`)
  await gpuContext.close()
  expect(gpuParticles.backendActual).toBe('webgpu')
  expect(refusal).toContain('VFX_BACKEND_UNSUPPORTED')

  // the 10 minute soak: the scene replays on every frame; the heap is read after a collection at each end
  const soakContext = await browser.newContext()
  const soak = await soakContext.newPage()
  await soak.goto('/city-kit/catalog.json?vfx=effect-runtime')
  const cdp = await soakContext.newCDPSession(soak)
  await soak.evaluate(`import('/@fs${ROOT}/e2e/support/particlePage.ts').then((m) => { window.__m = m; return m.startSoak(256) })`)
  await soak.waitForTimeout(30_000)
  await cdp.send('HeapProfiler.collectGarbage')
  const heapStart = (await soak.evaluate('window.__m.heapMiB()')) as number
  await soak.waitForTimeout(SOAK_MS)
  await cdp.send('HeapProfiler.collectGarbage')
  const heapEnd = (await soak.evaluate('window.__m.heapMiB()')) as number
  const soakFrames = (await soak.evaluate('window.__m.soakFrames()')) as number
  await soakContext.close()

  const lock = JSON.parse(readFileSync(join(ROOT, 'kit/effekseer.lock.json'), 'utf8')) as { runtime: { files: Record<string, string> } }
  const files = Object.keys(lock.runtime.files)
  const brotliBytes = files.reduce((n, f) => n + brotliCompressSync(readFileSync(join(ROOT, 'dist/upstream/effekseer', f))).length, 0)
  const measured = {
    laptop: out.laptop,
    phone: out.phone,
    brotliKiB: Math.round((brotliBytes / 1024) * 10) / 10,
    soakHeapGrowthMiB: Math.round((heapEnd - heapStart) * 100) / 100,
    webgpu: { effectsSupported: false, refusal, particles: summarize(gpuParticles) },
  }
  const decided = verdict(measured)
  mkdirSync(join(ROOT, 'build/bench'), { recursive: true })
  writeFileSync(
    join(ROOT, 'build/bench/vfx-trial.json'),
    `${JSON.stringify({ host: { name: hostname(), cpu: cpus()[0]?.model, cores: cpus().length, renderer: 'software GL (SwiftShader)' }, scene: { frames: FRAMES, soakMs: SOAK_MS, soakFrames, heapStartMiB: heapStart, heapEndMiB: heapEnd }, ...measured, ...decided }, null, 2)}\n`,
  )
  // the JSON holds every number and the verdict equals the rule applied to them
  const written = JSON.parse(readFileSync(join(ROOT, 'build/bench/vfx-trial.json'), 'utf8')) as typeof measured & { verdict: string }
  expect(written.verdict).toBe(verdict(written).verdict)
  expect(['adopt', 'reject']).toContain(written.verdict)
})
