/**
 * @file impostors.ts
 * @description CITY-PERF-R012.3 — far-field impostors: beyond the loaded
 * chunks, out to 3000 m, each district draws as impostors. An 8 by 8 view
 * atlas of 128 px per view bakes at run time into one 1024 px square
 * render target per building class on first need; one instanced draw per
 * class draws every far building. Pure: the caller supplies the far field,
 * the camera and the record of baked classes, and the same input gives the
 * same output.
 */
// spec: CITY-PERF-R012.3

/** The far reach: far buildings draw out to 3000 m, and none beyond it. */
export const FAR_REACH_M = 3000

/** The atlas shape: an 8 by 8 view atlas of 128 px per view in one square. */
export const ATLAS_VIEWS = 8
export const ATLAS_VIEW_PX = 128
/** The square render target each class bakes: 8 views of 128 px = 1024 px. */
export const ATLAS_PX = ATLAS_VIEWS * ATLAS_VIEW_PX

/** A far building: its building class and where it stands. */
export interface FarBuilding {
  class: string
  x: number
  z: number
}

/** One class's impostor draw: the class and how many far buildings it draws. */
export interface ImpostorDraw {
  class: string
  instances: number
}

/** One frame's impostors: the draws and the classes whose atlas bakes on this frame. */
export interface ImpostorFrame {
  draws: ImpostorDraw[]
  bake: string[]
}

/**
 * The frame's impostors: one instanced draw per building class with far
 * buildings within 3000 m of the camera — a building beyond the reach draws
 * nothing. A class whose atlas is not yet baked (not in `baked`) bakes its
 * 1024 px target on first need; the caller records the baked classes, so an
 * atlas bakes once. Pure: the same input gives the same output.
 */
export function update(camera: { x: number; z: number }, buildings: readonly FarBuilding[], baked: ReadonlySet<string>): ImpostorFrame {
  const byClass = new Map<string, number>()
  const bake: string[] = []
  for (const b of buildings) {
    const dx = b.x - camera.x
    const dz = b.z - camera.z
    if (dx * dx + dz * dz > FAR_REACH_M * FAR_REACH_M) continue
    byClass.set(b.class, (byClass.get(b.class) ?? 0) + 1)
    if (!baked.has(b.class) && !bake.includes(b.class)) bake.push(b.class)
  }
  const draws: ImpostorDraw[] = []
  for (const [klass, instances] of byClass) draws.push({ class: klass, instances })
  return { draws, bake }
}