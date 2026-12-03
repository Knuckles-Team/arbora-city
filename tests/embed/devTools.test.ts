/**
 * @file devTools.test.ts
 * @description CITY-PACKAGE-R009.5: the dev page offers the play verbs as
 * browser model-context tools, and the release embed holds none of them.
 */
// spec: CITY-PACKAGE-R009.5
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import type { CityHandle } from '../../src/engine/index'
import { registerDevTools, type ModelContextTool } from '../../src/embed/devTools'
import { ensureBuilt } from '../support/build'

/** A handle stub with the six play methods; `omit` leaves some out. */
function stubHandle(omit: string[] = []): CityHandle & Record<string, ReturnType<typeof vi.fn>> {
  const handle: Record<string, unknown> = {
    observe: vi.fn(() => ({ tick: 12 })),
    describeActions: vi.fn(() => [{ type: 'build' }]),
    command: vi.fn((cmd: unknown) => ({ accepted: true, cmd })),
    debug: vi.fn((cmd: unknown) => ({ stepped: cmd })),
    getPerf: vi.fn(() => ({ view: '2d' })),
    getState: vi.fn(() => ({ status: 'ready' })),
    dispatch: vi.fn(),
    on: vi.fn(),
    dispose: vi.fn(),
  }
  for (const name of omit) delete handle[name]
  return handle as CityHandle & Record<string, ReturnType<typeof vi.fn>>
}

/** A stub `document.modelContext` that keeps the registered tools. */
function stubContext(): { doc: Document; tools: Map<string, ModelContextTool> } {
  const tools = new Map<string, ModelContextTool>()
  const doc = {
    modelContext: {
      registerTool(tool: ModelContextTool) {
        tools.set(tool.name, tool)
        return { unregister: () => tools.delete(tool.name) }
      },
    },
  } as unknown as Document
  return { doc, tools }
}

describe('registerDevTools', () => {
  // spec: CITY-PACKAGE-R009.5
  it('tools_register_in_dev_and_unregister_on_dispose', async () => {
    // The six tools register with schemas and call the handle.
    const { doc, tools } = stubContext()
    const handle = stubHandle()
    const originalDispose = handle.dispose
    registerDevTools(handle, doc)
    expect([...tools.keys()].sort()).toEqual(['city_actions', 'city_command', 'city_debug', 'city_observe', 'city_perf', 'city_state'])
    for (const tool of tools.values()) {
      expect(tool.inputSchema.type).toBe('object')
      expect(tool.description.length).toBeGreaterThan(0)
    }
    expect((tools.get('city_command')!.inputSchema.required as string[])).toEqual(['type'])
    const observed = await tools.get('city_observe')!.execute({})
    expect(handle.observe).toHaveBeenCalledOnce()
    expect(JSON.parse(observed.content[0].text)).toEqual({ tick: 12 })
    await tools.get('city_command')!.execute({ type: 'build', x: 1 })
    expect(handle.command).toHaveBeenCalledWith({ type: 'build', x: 1 })
    await expect(tools.get('city_command')!.execute({ x: 1 })).rejects.toThrow()
    await tools.get('city_debug')!.execute({ type: 'stepPaused', ticks: 1 })
    expect(handle.debug).toHaveBeenCalledWith({ type: 'stepPaused', ticks: 1 })
    await tools.get('city_actions')!.execute({})
    await tools.get('city_perf')!.execute({})
    await tools.get('city_state')!.execute({})
    expect(handle.describeActions).toHaveBeenCalledOnce()
    expect(handle.getPerf).toHaveBeenCalledOnce()
    expect(handle.getState).toHaveBeenCalledOnce()

    // dispose unregisters every tool and still disposes the city.
    handle.dispose()
    expect(tools.size).toBe(0)
    expect(originalDispose).toHaveBeenCalledOnce()

    // A handle without `observe` leaves `city_observe` out.
    const partial = stubContext()
    registerDevTools(stubHandle(['observe']), partial.doc)
    expect(partial.tools.has('city_observe')).toBe(false)
    expect(partial.tools.size).toBe(5)

    // Without modelContext the call is a no-op.
    const bare = stubHandle()
    const before = bare.dispose
    expect(() => registerDevTools(bare, {} as Document)()).not.toThrow()
    expect(bare.dispose).toBe(before)

    // The built bundle text contains no registerDevTools.
    const embed = readFileSync(join(ensureBuilt(), 'embed', 'arbora-city.js'), 'utf8')
    expect(embed).not.toContain('registerDevTools')
    expect(embed).not.toContain('city_observe')
    expect(embed).not.toContain('modelContext')
  })
})
