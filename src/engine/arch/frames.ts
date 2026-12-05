// spec: CITY-ARCH-R002
/**
 * @file frames.ts
 * @description Large positions are addresses: a system and a frame plus
 * double-precision metres within it. A frame owns an origin in its parent
 * frame's metres; nearby origins subtract at the lowest common ancestor frame
 * before any value reaches a float32 vertex buffer, so the GPU receives only
 * camera-relative offsets. `worldToLocal` is the forward transform of the
 * row: an absolute position becomes metres within a frame, and `localToWorld`
 * is its inverse. Body frames are inertial and rotating, orbits read the
 * shared tick and the orbital epoch, and the frame transform supplies
 * rotation and derivatives where velocity is needed; those fixtures come
 * with the rows that bind them (CITY-ARCH-R003 rebases, CITY-ARCH-R004 hands
 * off). The subtraction is what makes it necessary: the float32 spacing of an
 * absolute coordinate is 0.12 mm at 2000 m, 0.98 mm at 10000 m, 1.95 mm at
 * 20000 m and 7.8 mm at 100000 m (`float32Spacing`).
 */

/** A position as double-precision metres. */
export type WorldPosition = [number, number, number]

/** A position within a frame: double-precision metres from the frame origin. */
export type LocalPosition = WorldPosition

/** The address of one frame: the system it belongs to and the frame itself. */
export interface FrameAddress {
  system: string
  frame: string
}

/** One frame: its address, its parent, and its origin in the parent's metres. */
export interface Frame {
  system: string
  id: string
  /** The parent frame's id; `null` is the system root. */
  parent: string | null
  /** The origin of this frame in the parent frame's double-precision metres. */
  origin: WorldPosition
}

/** Frames keyed by address. */
export type FrameTable = ReadonlyMap<string, Frame>

/** The key of one address: `system:frame`. */
export const frameKey = (address: FrameAddress): string => `${address.system}:${address.frame}`

/** The frame table of a list of frames. */
export function frameTable(frames: readonly Frame[]): FrameTable {
  return new Map(frames.map((f) => [frameKey({ system: f.system, frame: f.id }), f]))
}

/**
 * The origin of `address` in its system's root frame: the parent chain is
 * walked to the root and the origins are summed root first, so nearby origins
 * subtract at the lowest common ancestor frame. An unknown frame or a cycle
 * throws.
 */
export function originInSystem(frames: FrameTable, address: FrameAddress): WorldPosition {
  const chain: Frame[] = []
  const seen = new Set<string>()
  let current: FrameAddress | null = address
  while (current !== null) {
    const key = frameKey(current)
    if (seen.has(key)) throw new Error(`originInSystem: frame cycle at ${key}`)
    seen.add(key)
    const frame = frames.get(key)
    if (!frame) throw new Error(`originInSystem: unknown frame ${key}`)
    chain.unshift(frame)
    current = frame.parent === null ? null : { system: frame.system, frame: frame.parent }
  }
  let origin: WorldPosition = [0, 0, 0]
  for (const frame of chain) {
    origin = [origin[0] + frame.origin[0], origin[1] + frame.origin[1], origin[2] + frame.origin[2]]
  }
  return origin
}

/**
 * Forward transform (CITY-ARCH-R002): an absolute position becomes metres
 * within `address`, the frame origin subtracted in double precision before
 * any value can reach a float32 vertex buffer.
 */
export function worldToLocal(frames: FrameTable, address: FrameAddress, position: WorldPosition): LocalPosition {
  const origin = originInSystem(frames, address)
  return [position[0] - origin[0], position[1] - origin[1], position[2] - origin[2]]
}

/** Inverse transform (CITY-ARCH-R002): metres within `address` become an absolute position. */
export function localToWorld(frames: FrameTable, address: FrameAddress, local: LocalPosition): WorldPosition {
  const origin = originInSystem(frames, address)
  return [origin[0] + local[0], origin[1] + local[1], origin[2] + local[2]]
}

/**
 * The float32 spacing at `metres`: the gap between the two closest float32
 * values around the magnitude, found with `Math.fround`. It is 0.12 mm at
 * 2000 m, 0.98 mm at 10000 m, 1.95 mm at 20000 m and 7.8 mm at 100000 m, so
 * the GPU receives only camera-relative offsets.
 */
export function float32Spacing(metres: number): number {
  const f = Math.fround(metres)
  if (f === 0) return 0
  // A step below one float32 ulp at this magnitude; doubling until fround moves f.
  // 2 ** 24 = 16777216, written as a literal: the power operator is not IEEE-exact.
  let step = Math.fround(Math.abs(f) / 16777216)
  while (Math.fround(f + step) === f) step *= 2
  return Math.fround(f + step) - f
}