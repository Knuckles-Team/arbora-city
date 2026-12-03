/**
 * @file scaleClass.ts
 * @description Ship scale classes (scout, corvette, frigate, mothership) and
 * the part-count limits of each. The earlier prototype classified by hull
 * length only and had a fifth class; the rows' four classes, length ranges and
 * part counts replace it.
 */
// spec: CITY-SHIPBUILD-R003.1, CITY-SHIPBUILD-R003.2, CITY-SHIPBUILD-R003.3, CITY-SHIPBUILD-R003.4

export type ScaleClassName = 'scout' | 'corvette' | 'frigate' | 'mothership'
export type Room = 'livingQuarter' | 'medicalBay' | 'commandCentre'
type Range = readonly [number, number]

export interface ScaleClass {
  readonly name: ScaleClassName
  readonly lengthM: Range
  readonly engines: Range
  readonly cockpits: Range
  readonly weaponPods: Range
  readonly cargoBays: Range
  readonly rooms: readonly Room[]
}

export const SCALE_CLASSES: readonly ScaleClass[] = [
  { name: 'scout', lengthM: [5, 15], engines: [1, 3], cockpits: [1, 1], weaponPods: [0, 2], cargoBays: [0, 2], rooms: [] },
  { name: 'corvette', lengthM: [50, 100], engines: [2, 6], cockpits: [1, 1], weaponPods: [2, 4], cargoBays: [2, 4], rooms: ['livingQuarter'] },
  { name: 'frigate', lengthM: [200, 500], engines: [4, 10], cockpits: [1, 2], weaponPods: [4, 8], cargoBays: [4, 8], rooms: ['livingQuarter', 'medicalBay'] },
  { name: 'mothership', lengthM: [1000, 5000], engines: [10, 20], cockpits: [3, 5], weaponPods: [8, 16], cargoBays: [10, 20], rooms: ['livingQuarter', 'medicalBay', 'commandCentre'] },
]

export interface ShipLayout {
  readonly lengthM: number
  readonly engines: number
  readonly cockpits: number
  readonly weaponPods: number
  readonly cargoBays: number
  readonly rooms?: readonly Room[]
}

const within = (n: number, [lo, hi]: Range): boolean => n >= lo && n <= hi

/** The class whose length range holds the hull, or undefined for a length between classes. */
export function classOfLength(lengthM: number): ScaleClass | undefined {
  return SCALE_CLASSES.find((c) => within(lengthM, c.lengthM))
}

export interface ClassCheck {
  readonly cls: ScaleClass | undefined
  readonly ok: boolean
  /** Limits the layout breaks, for example `engines` or `room:medicalBay`. */
  readonly violations: readonly string[]
}

/** Classify a layout by hull length and list the part-count limits it breaks. */
export function classify(ship: ShipLayout): ClassCheck {
  const cls = classOfLength(ship.lengthM)
  if (!cls) return { cls, ok: false, violations: ['lengthM'] }
  const violations: string[] = []
  if (!within(ship.engines, cls.engines)) violations.push('engines')
  if (!within(ship.cockpits, cls.cockpits)) violations.push('cockpits')
  if (!within(ship.weaponPods, cls.weaponPods)) violations.push('weaponPods')
  if (!within(ship.cargoBays, cls.cargoBays)) violations.push('cargoBays')
  for (const room of cls.rooms) if (!ship.rooms?.includes(room)) violations.push(`room:${room}`)
  return { cls, ok: violations.length === 0, violations }
}
