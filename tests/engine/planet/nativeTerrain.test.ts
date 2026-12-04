// spec: CITY-PLANET-R015.4
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { loadNativeElevation, TERRAIN_RECIPE_VERSION } from '../../../src/engine/planet/native-terrain.js'

const root = `${process.cwd()}/`
const wasmPath = `${root}public/planet-engine/terrain-v1.wasm`

let bytes: ArrayBuffer

beforeAll(() => {
  execFileSync('node', ['scripts/build-planet-engine.mjs'], { cwd: root, stdio: 'inherit' })
  const file = readFileSync(wasmPath)
  bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer
}, 600_000)

/** A point on the +x/+y edge of the cube face, reached from the two faces that share it. */
function borderDirections(offset: number): [[number, number, number], [number, number, number]] {
  const fromFaceX = [1, 1, offset]
  const fromFaceY = [1, 1, offset]
  const unit = (v: number[]) => {
    const length = Math.hypot(...v)
    return v.map(axis => Math.fround(axis / length)) as [number, number, number]
  }
  return [unit(fromFaceX), unit(fromFaceY)]
}

describe('native terrain from the committed noise graphs', () => {
  // spec: CITY-PLANET-R015.4
  it('border_samples_match_from_both_faces', async () => {
    const elevation = await loadNativeElevation(bytes)
    for (let step = -16; step <= 16; step++) {
      const [first, second] = borderDirections(step / 16)
      const height = elevation(42, ...first)
      expect(Object.is(height, elevation(42, ...second))).toBe(true)
      expect(height < 0).toBe(elevation(42, ...second) < 0)
      expect(Number.isFinite(height)).toBe(true)
    }

    // A saved recipe reproduces its heights: the same seed and direction give the same bits on a second load.
    const again = await loadNativeElevation(bytes)
    const direction: [number, number, number] = [0.6, -0.48, 0.64].map(Math.fround) as [number, number, number]
    const heights = [1, 42, 1337].map(seed => elevation(seed, ...direction))
    expect(heights.map(h => again(1, ...direction) === h)).toEqual([true, false, false])
    expect(new Set(heights).size).toBe(3)
    expect(elevation(42, ...direction)).toBe(again(42, ...direction))

    // terrain_version equals the recipe version of the registry.
    const registry = JSON.parse(readFileSync(`${root}planet-engine/graphs/graphs.json`, 'utf8')) as { recipeVersion: number }
    const { instance } = await WebAssembly.instantiate(bytes)
    expect((instance.exports.terrain_version as () => number)()).toBe(registry.recipeVersion)
    expect(TERRAIN_RECIPE_VERSION).toBe(registry.recipeVersion)
  })
})
