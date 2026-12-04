/**
 * @file simWorkerDouble.ts
 * @description A `Worker` for the jsdom suite that runs the simulation worker's own host in process, in a module graph of
 * its own (so the worker's `world` and event bus are never the main thread's). Messages cross by structured clone, as
 * they do between real threads, and each wake is driven by a timer at the fixed tick. Physics and navigation are refused.
 */
import { vi } from 'vitest'
import type { SimCommand, SimMessage } from '../../src/engine/runtime/messages'

type Listener = (event: { data: SimMessage }) => void

/** The double the setup file installs for `new Worker(<sim.worker url>)`. */
export class SimWorkerDouble {
  private readonly listeners = new Set<Listener>()
  private host: Promise<{ handle(c: SimCommand): Promise<void>; wake(now: number): void }> | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private dead = false
  onmessage: ((event: { data: SimMessage }) => void) | null = null
  onerror: unknown = null

  constructor(_url: unknown, options?: { name?: string }) {
    const name = options?.name ?? ''
    this.host = (async () => {
      vi.resetModules()
      ;(globalThis as { name?: string }).name = name
      const { createSimHost } = await import('../../src/engine/runtime/sim.worker')
      const host = createSimHost(
        (message) => {
          if (this.dead) return
          const data = structuredClone(message)
          queueMicrotask(() => {
            for (const listener of this.listeners) listener({ data })
            this.onmessage?.({ data })
          })
        },
        { loadEngines: async () => [{ id: 'jolt', reason: 'fetch' }, { id: 'recast', reason: 'fetch' }] },
      )
      const started = performance.now()
      this.timer = setInterval(() => host.wake(performance.now() - started), 50)
      return host
    })()
  }

  addEventListener(type: string, listener: Listener): void {
    if (type === 'message') this.listeners.add(listener)
  }

  removeEventListener(type: string, listener: Listener): void {
    if (type === 'message') this.listeners.delete(listener)
  }

  postMessage(command: SimCommand, _transfer?: unknown): void {
    if (this.dead) return
    const cloned = command.type === 'returnBuffer' ? command : structuredClone(command)
    void this.host?.then((host) => host.handle(cloned))
  }

  terminate(): void {
    this.dead = true
    if (this.timer) clearInterval(this.timer)
    this.listeners.clear()
  }

  dispatchEvent(): boolean {
    return true
  }
}
