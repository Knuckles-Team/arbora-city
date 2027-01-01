/**
 * @file main.ts
 * @description The session server's entry module. `bootServerEngines` is the
 * server half of CITY-ARCH-R020.6: it runs the same engine start as the
 * simulation worker, on the server's main thread, and builds the physics
 * world the tick thread steps. `runSessionServer` (CITY-ONLINE-R001.6) joins
 * this module when its own rows land.
 */
import { startEngines, type EngineRefusal } from '../engine/arch/engines'
import { createPhysicsWorld } from '../engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld } from '../engine/physics/types'

/** What the server holds after its engines start. */
export interface ServerEngines {
  refusals: EngineRefusal[]
  /** The site frame's physics world, or `undefined` when `jolt` was refused. */
  physics: PhysicsWorld | undefined
}

// part of the open row CITY-ARCH-R020.6
/** Load both engines and build the site world; a refused engine is reported, never replaced. */
export const bootServerEngines = async (start: () => Promise<EngineRefusal[]> = startEngines): Promise<ServerEngines> => {
  const refusals = await start()
  const physics = refusals.some((r) => r.id === 'jolt') ? undefined : createPhysicsWorld(1, PHYSICS_SETTINGS.default)
  return { refusals, physics }
}
