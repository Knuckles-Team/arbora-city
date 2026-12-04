/**
 * @file headlessCity.ts
 * @description A city run with no browser: the simulation worker's own host driven in process by fake time, so a
 * test steps the city through the production chain (`createSimHost` -> `createCityRun` -> `tickSim`) and never
 * through a private shortcut (CITY-RUNTIME-R001.1). Physics and navigation are refused, so only the city world runs.
 */
import type { EngineRefusal } from '../../src/engine/arch/engines'
import type { ConnectorClassEntry } from '../../src/engine/mapping/roles'
import { TICK_MS } from '../../src/engine/runtime/constants'
import type { SimCommand, SimMessage } from '../../src/engine/runtime/messages'
import type { DigestRecord } from '../../src/engine/runtime/replay'
import { createSimHost, type SimWorkerHost } from '../../src/engine/runtime/sim.worker'
import type { Scenario } from '../../src/source/scenario'

const REFUSED: EngineRefusal[] = [
  { id: 'jolt', reason: 'fetch' },
  { id: 'recast', reason: 'fetch' },
]

export interface HeadlessOptions {
  seed: number
  startTimeS: number
  speed?: number
  scenario?: Scenario | null
  classes?: readonly ConnectorClassEntry[]
  record?: boolean
  mode?: 'demo' | 'live'
}

export interface HeadlessCity {
  readonly host: SimWorkerHost
  readonly posted: SimMessage[]
  /** The digests the worker posted, one every 100 city ticks. */
  readonly digests: DigestRecord[]
  send(command: SimCommand): Promise<void>
  /** Wake the worker once per 50 ms of fake time until the city tick reaches `tick`; `before` runs ahead of each wake. */
  runTo(tick: number, before?: (cityTick: number) => Promise<void> | void): Promise<void>
}

/** Boot the worker's host and return the handle that drives it. */
export async function startHeadlessCity(options: HeadlessOptions): Promise<HeadlessCity> {
  const posted: SimMessage[] = []
  const digests: DigestRecord[] = []
  const host = createSimHost(
    (message) => {
      posted.push(message)
      if (message.type === 'digest') digests.push({ tick: message.tick, digest: message.digest })
    },
    { loadEngines: async () => REFUSED },
  )
  await host.handle({
    type: 'init',
    seed: options.seed,
    mode: options.mode ?? 'demo',
    startTimeS: options.startTimeS,
    speed: options.speed ?? 1,
    ...(options.record ? { record: true } : {}),
    ...(options.scenario ? { scenario: options.scenario, classes: options.classes ?? [] } : {}),
  })
  let now = 0
  host.wake(now)
  return {
    host,
    posted,
    digests,
    send: (command) => host.handle(command),
    async runTo(tick, before) {
      while (host.cityTick < tick) {
        await before?.(host.cityTick)
        now += TICK_MS
        host.wake(now)
        // Keep the message log small: a world message per tick is only read by the tests that ask for it.
        if (posted.length > 5000) posted.splice(0, posted.length - 5000)
      }
    },
  }
}
