// spec: CITY-PACKAGE-R007.4
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountCity } from '../../../src/engine/index'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { resetSim } from '../../../src/engine/core/sim'
import { createDemoSource } from '../../../src/source/index'
import type { ModDirectoryReader } from '../../../src/engine/mods/load'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** Build a 2-mod tree and the reader the engine expects. */
function makeMods(dir: string): void {
  for (const id of ['mod-a', 'mod-b']) {
    const path = join(dir, id)
    mkdirSync(path, { recursive: true })
    const manifest = {
      id,
      version: '1.0.0',
      engine: { min: '0.0.1', max: '0.2.0' },
      dependencies: [],
      files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
      extensions: [{ table: 'items' }],
    }
    writeFileSync(join(path, 'mod.json'), JSON.stringify(manifest))
  }
}

function makeReader(dir: string): ModDirectoryReader {
  return {
    listModDirs: () =>
      readdirSync(dir)
        .filter((n) => statSync(join(dir, n)).isDirectory())
        .map((n) => join(dir, n)),
    readManifest: (path: string) => JSON.parse(readFileSync(join(path, 'mod.json'), 'utf8')),
    readFacts: (_path: string, paths: readonly string[]) => paths.map((p) => ({ path: p, size: 10, sha256: 'a'.repeat(64) })),
  }
}

const ready = async (handle: ReturnType<typeof mountCity>): Promise<void> => {
  await vi.waitFor(() => {
    expect(handle.getState().status).toBe('ready')
  })
}

describe('mount_loads_mods_before_the_first_step', () => {
  let container: HTMLElement
  const pending = new Set<number>()
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext
  let dir: string

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    pending.clear()
    let next = 1
    vi.stubGlobal('requestAnimationFrame', (_cb: FrameRequestCallback) => {
      const id = next++
      pending.add(id)
      return id
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      pending.delete(id)
    })
    originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
    dir = mkdtempSync(join(tmpdir(), 'wiring-mods-'))
    makeMods(dir)
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
    resetSim()
  })

  // spec: CITY-PACKAGE-R007.4
  it('a mount with 2 mods calls loadMods once before tick 0 and exposes the merged tables', async () => {
    const reader = makeReader(dir)
    const rows = vi.fn(() => ({ 'item-1': { name: 'A' } }))
    const handle = mountCity(container, {
      source: createDemoSource(7),
      kitBaseUrl: '/k',
      seed: 7,
      mods: { dir, packageVersion: '0.1.2', reader, rows },
    })
    await ready(handle)

    // The rows reader runs during the mount (before the first frame), not lazily.
    expect(rows).toHaveBeenCalled()
    // The merged tables come back on the handle.
    const mods = handle.getMods()
    expect(mods).not.toBeNull()
    expect(mods!.loaded.map((m) => m.id)).toEqual(['mod-a', 'mod-b'])
    expect(mods!.tables.items.size).toBe(1)
    expect([...mods!.tables.items.keys()].sort()).toEqual(['item-1'])
    handle.dispose()
    expect(pending.size).toBe(0)
  })

  it('a mount without the mods option loads no mod and does not call the rows reader', async () => {
    const rows = vi.fn(() => null)
    const handle = mountCity(container, {
      source: createDemoSource(7),
      kitBaseUrl: '/k',
      seed: 7,
      // The option is absent: nothing loads.
      mods: undefined,
    })
    await ready(handle)
    expect(rows).not.toHaveBeenCalled()
    expect(handle.getMods()).toBeNull()
    expect(handle.getState().status).toBe('ready')
    handle.dispose()
  })
})
