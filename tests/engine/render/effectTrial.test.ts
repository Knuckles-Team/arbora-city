/**
 * @file effectTrial.test.ts
 * @description CITY-RENDER-R011.1 and R011.3: the flag, backend and digest gates of the effect runtime trial.
 */
// spec: CITY-RENDER-R011.1
// spec: CITY-RENDER-R011.3
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { fetchEffekseer } from '../../../scripts/fetch-effekseer.mjs'
import { createEffectTrial, type EffekseerContext, type EffekseerRuntime } from '../../../src/engine/render/vfx/effectTrial'

const gl = {} as WebGL2RenderingContext
const renderer = { getContext: () => gl, resetState: vi.fn() } as never

function runtime() {
  const context = {
    init: vi.fn(),
    loadEffect: vi.fn((_p: string, _s: number, ok: () => void) => {
      ok()
      return {}
    }),
    play: vi.fn(() => ({ setRotation: vi.fn() })),
    update: vi.fn(),
    setProjectionMatrix: vi.fn(),
    setCameraMatrix: vi.fn(),
    draw: vi.fn(),
    getRestInstancesCount: () => 3997,
    getUpdateTime: () => 0.1,
    getDrawTime: () => 0.2,
    setRestorationOfStatesFlag: vi.fn(),
    stopAll: vi.fn(),
  } satisfies EffekseerContext
  const rt: EffekseerRuntime = { initRuntime: vi.fn((_p, ok) => ok()), createContext: () => context }
  return { rt, context }
}
const options = { runtimeBase: '/u', effects: { 'vfx.spark-burst': '/e.efkefc' } }

describe('CITY-RENDER-R011.1 effect trial gates', () => {
  it('flag_backend_and_digest_gates', async () => {
    const { rt, context } = runtime()
    // without the flag nothing loads
    expect(await createEffectTrial(renderer, { ...options, search: '', runtime: rt })).toBeNull()
    expect(rt.initRuntime).not.toHaveBeenCalled()
    // on WebGPU it refuses
    await expect(createEffectTrial(renderer, { ...options, search: '?vfx=effect-runtime', runtime: rt, backend: 'webgpu' })).rejects.toThrow('VFX_BACKEND_UNSUPPORTED')
    // with the flag it loads, and play takes only our ids
    const trial = (await createEffectTrial(renderer, { ...options, search: '?vfx=effect-runtime', runtime: rt }))!
    trial.play('vfx.spark-burst', { x: 1, y: 2, z: 3 })
    expect(context.play).toHaveBeenCalledWith({}, 1, 2, 3)
    expect(() => trial.play('not-ours', { x: 0, y: 0, z: 0 })).toThrow('VFX_EFFECT_UNKNOWN')
    // a flipped archive byte refuses KERNEL_UNAVAILABLE
    const cache = mkdtempSync(join(tmpdir(), 'efk-'))
    process.env.KIT_TOOLS_CACHE = cache
    const lock = join(cache, 'lock.json')
    writeFileSync(lock, JSON.stringify({ runtime: { archive: 'E1.0.0.zip', url: 'https://example.invalid/E1.0.0.zip', sha256: '0'.repeat(64), files: {} } }))
    const flipped = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])))
    await expect(fetchEffekseer({ out: join(cache, 'out'), lockPath: lock, fetchImpl: flipped as never })).rejects.toThrow('KERNEL_UNAVAILABLE')
  })
  // spec: CITY-RENDER-R011.3
  it('refusal_keeps_particles_and_release_has_no_flag', async () => {
    const { rt } = runtime()
    // a refused load rejects, so the caller keeps drawing through the particle system alone
    rt.initRuntime = vi.fn((_p, _ok, bad) => bad())
    await expect(createEffectTrial(renderer, { ...options, search: '?vfx=effect-runtime', runtime: rt })).rejects.toThrow('KERNEL_UNAVAILABLE')
    // no release build turns the flag on
    const { readFileSync } = await import('node:fs')
    for (const f of ['vite.lib.config.ts', 'vite.embed.config.ts', 'package.json']) expect(readFileSync(join(process.cwd(), f), 'utf8')).not.toMatch(/vfx=effect-runtime/)
  })
})
