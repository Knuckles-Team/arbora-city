/**
 * @file devTools.ts
 * @description `registerDevTools`: on the development page, offer the play
 * verbs of CITY-PACKAGE-R009.4 as browser model-context tools
 * (CITY-PACKAGE-R009.5). A handle method that does not exist leaves its tool
 * unregistered; without `document.modelContext` nothing registers. The
 * production build never references this module.
 */
import { z } from 'zod'
import type { CityHandle } from '../engine/index'

/** One tool as the page's model context receives it. */
export interface ModelContextTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute(input: unknown): Promise<{ content: { type: 'text'; text: string }[] }>
}

/** The part of the browser model-context API the page uses. */
export interface ModelContext {
  registerTool(tool: ModelContextTool): { unregister?(): void } | void
  unregisterTool?(name: string): void
}

declare global {
  interface Document {
    modelContext?: ModelContext
  }
}

// spec: CITY-PACKAGE-R009.5
const command = z.looseObject({ type: z.string() })
const none = z.object({})

/** The six tools: name, handle method (as `scripts/play.mjs` maps its verbs), input schema. */
export const DEV_TOOLS = [
  { name: 'city_observe', method: 'observe', input: none, description: 'Observe the running city: the tick and what the player sees.' },
  { name: 'city_actions', method: 'describeActions', input: none, description: 'List the commands the city accepts now.' },
  { name: 'city_command', method: 'command', input: command, description: 'Send one player command to the city.' },
  { name: 'city_debug', method: 'debug', input: command, description: 'Send one debug command, such as a paused deterministic step.' },
  { name: 'city_perf', method: 'getPerf', input: none, description: 'Read the renderer performance sample.' },
  { name: 'city_state', method: 'getState', input: none, description: 'Read the city state snapshot.' },
] as const

/**
 * Register the tools whose handle method exists. Returns a function that
 * unregisters them; `handle.dispose()` also unregisters them.
 */
export function registerDevTools(handle: CityHandle, doc: Document = document): () => void {
  const context = doc.modelContext
  if (typeof context?.registerTool !== 'function') return () => undefined
  const methods = handle as unknown as Record<string, unknown>
  const registered: { name: string; unregister?: () => void }[] = []
  for (const tool of DEV_TOOLS) {
    const method = methods[tool.method]
    if (typeof method !== 'function') continue
    const inputSchema = z.toJSONSchema(tool.input) as Record<string, unknown>
    const result = context.registerTool({
      name: tool.name,
      description: tool.description,
      inputSchema,
      async execute(input) {
        const args = tool.input === none ? [] : [tool.input.parse(input)]
        const value: unknown = await (method as (...a: unknown[]) => unknown).apply(handle, args)
        return { content: [{ type: 'text', text: JSON.stringify(value ?? null) }] }
      },
    })
    registered.push({ name: tool.name, unregister: result && typeof result.unregister === 'function' ? () => result.unregister?.() : undefined })
  }

  let done = false
  const unregisterAll = (): void => {
    if (done) return
    done = true
    for (const tool of registered) {
      if (tool.unregister) tool.unregister()
      else context.unregisterTool?.(tool.name)
    }
  }
  const dispose = handle.dispose.bind(handle)
  handle.dispose = () => {
    unregisterAll()
    dispose()
  }
  return unregisterAll
}
