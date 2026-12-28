// spec: CITY-SOURCE-R014.1
/**
 * @file planetEdits.test.ts
 * @description The planet edit methods of the `CitySource` interface
 * (CITY-SOURCE-R014.1). The sibling rows of the R014 family extend this
 * file: the operation list and the schemas (R014.2), the grant and the
 * conflict flow (R014.3), the demo store (R014.4), the writer wiring
 * (R014.5), the hot-path proof (R014.6) and the owner actions (R014.7).
 */
import { describe, expect, it } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource } from '../../src/source/arbora'
import { planetEditsSupported } from '../../src/source/citySource'
import type { CitySource, PlanetEditEntry, PlanetRef, PlanetSnapshotRecord } from '../../src/source/citySource'
import { SourceError } from '../../src/source/errors'
import type { ArboraTransport } from '../../src/source/transport'

const TRANSPORT: ArboraTransport = { invoke: () => Promise.reject(new Error('no transport in the planet edits test')) }

/** The ref of one shared planet: the world, the body and the terrain recipe version. */
const REF: PlanetRef = { worldId: 'planet-edits-world', bodyId: 'planet-edits-body', recipeVersion: 'starter-v1' }

/** The six planet edit methods the interface gains (CITY-SOURCE-R014.1). */
const PLANET_METHODS = [
  'planetPolicy',
  'planetEdits',
  'appendPlanetEdits',
  'planetSnapshots',
  'putPlanetSnapshots',
  'trimPlanetEdits',
] as const

/** One append of the writer: entries behind the sequence the writer last read. */
const APPEND = { expectedSeq: 0, entries: [] as PlanetEditEntry[] }

/** One 32-lowercase-hexadecimal brick key. */
const BRICK_KEY = '0123456789abcdef0123456789abcdef'

const RECORDS: PlanetSnapshotRecord[] = []

/** A source whose six planet methods all work and whose capability is on. */
function completeSource(): Record<string, unknown> {
  const ok = (): Promise<never> => Promise.resolve(undefined as never)
  return {
    capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: true },
    planetPolicy: ok,
    planetEdits: ok,
    appendPlanetEdits: ok,
    planetSnapshots: ok,
    putPlanetSnapshots: ok,
    trimPlanetEdits: ok,
  }
}

describe('planet edit methods of the interface', () => {
  it('six_methods_on_both_sources', async () => {
    // Both sources type-check against the extended interface...
    const demo: CitySource = createDemoSource(42)
    const arbora: CitySource = createArboraSource(TRANSPORT)
    // ...and both carry the six methods the interface requires.
    for (const name of PLANET_METHODS) {
      expect(typeof demo[name], `demo.${name}`).toBe('function')
      expect(typeof arbora[name], `arbora.${name}`).toBe('function')
    }
    // The capability is true only when all six work: a source with five
    // methods reports the capability as false, whatever its flag says.
    const six = completeSource()
    expect(planetEditsSupported(six)).toBe(true)
    const { trimPlanetEdits: _omitted, ...five } = six
    expect(planetEditsSupported(five)).toBe(false)
    // A source with all six methods but the capability off reports it false.
    const off = { ...six, capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: false } }
    expect(planetEditsSupported(off)).toBe(false)
    // Neither real source carries the capability at this row: the Arbora
    // source waits for the listed operations (R014.2), the demo source for
    // its local store (R014.4). Both keep edits in the local save only.
    expect(planetEditsSupported(demo)).toBe(false)
    expect(planetEditsSupported(arbora)).toBe(false)
    // A call without the capability rejects with PLANET_EDITS_UNSUPPORTED.
    for (const source of [demo, arbora]) {
      await expect(source.planetPolicy(REF)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
      await expect(source.planetEdits(REF, 0, 10)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
      await expect(source.appendPlanetEdits(REF, APPEND)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
      await expect(source.planetSnapshots(REF, [BRICK_KEY])).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
      await expect(source.putPlanetSnapshots(REF, RECORDS)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
      await expect(source.trimPlanetEdits(REF, [1])).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    }
    // Every refusal is a SourceError, like every other refusal of a source.
    await expect(demo.planetPolicy(REF)).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.trimPlanetEdits(REF, [1])).rejects.toBeInstanceOf(SourceError)
  })
})
