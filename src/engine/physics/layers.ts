/**
 * @file layers.ts
 * @description Our collision layers, the ignored-pair table and the contact
 * buffer (CITY-AVATAR-R022). The Jolt adapter maps these onto engine layers;
 * nothing here names the engine.
 */
import type { ContactEvent, ShapeId } from './types'

// spec: CITY-AVATAR-R022
/** Our 16-bit layers. */
export const LAYERS = { terrain: 1, building: 2, road: 4, prop: 8, avatar: 16, vehicle: 32, trigger: 64 } as const
export type LayerName = keyof typeof LAYERS

/** The mask each layer collides with unless a body overrides it. Triggers collide with nothing physically. */
export const DEFAULT_MASKS: Readonly<Record<LayerName, number>> = {
  terrain: LAYERS.avatar | LAYERS.vehicle | LAYERS.prop,
  building: LAYERS.avatar | LAYERS.vehicle | LAYERS.prop,
  road: LAYERS.avatar | LAYERS.vehicle | LAYERS.prop,
  prop: LAYERS.terrain | LAYERS.building | LAYERS.road | LAYERS.prop | LAYERS.avatar | LAYERS.vehicle,
  avatar: LAYERS.terrain | LAYERS.building | LAYERS.road | LAYERS.prop | LAYERS.vehicle,
  vehicle: LAYERS.terrain | LAYERS.building | LAYERS.road | LAYERS.prop | LAYERS.avatar | LAYERS.vehicle,
  trigger: 0,
}

/** At most this many contacts are delivered per step; the rest count in `droppedContacts`. */
export const MAX_CONTACTS_PER_STEP = 64

/** Pairs of our ids that never collide. */
export class IgnoreTable {
  private readonly pairs = new Set<number>()
  private static key(a: ShapeId, b: ShapeId): number {
    return a < b ? a * 4294967296 + b : b * 4294967296 + a
  }
  add(a: ShapeId, b: ShapeId): void {
    this.pairs.add(IgnoreTable.key(a, b))
  }
  remove(a: ShapeId, b: ShapeId): void {
    this.pairs.delete(IgnoreTable.key(a, b))
  }
  has(a: ShapeId, b: ShapeId): boolean {
    return this.pairs.has(IgnoreTable.key(a, b))
  }
}

/** True when the layers and masks of two bodies let them touch. */
export const layersCollide = (layerA: number, maskA: number, layerB: number, maskB: number): boolean =>
  (maskA & layerB) !== 0 && (maskB & layerA) !== 0

/** Collects contacts during a step and delivers them after it, sorted and capped. */
export class ContactBuffer {
  private events: ContactEvent[] = []
  private handlers: Array<(event: ContactEvent) => void> = []
  /** Contacts dropped over the cap since creation. */
  droppedContacts = 0

  onContact(handler: (event: ContactEvent) => void): void {
    this.handlers.push(handler)
  }

  add(event: ContactEvent): void {
    this.events.push(event)
  }

  /**
   * Deliver the buffered contacts sorted by `(a, b)`, at most 64, then clear the buffer.
   * Handlers run here, after the substeps, never inside an engine callback.
   */
  deliver(): number {
    const events = this.events
    this.events = []
    events.sort((x, y) => x.a - y.a || x.b - y.b)
    const count = Math.min(events.length, MAX_CONTACTS_PER_STEP)
    this.droppedContacts += events.length - count
    for (let i = 0; i < count; i++) for (const handler of this.handlers) handler(events[i] as ContactEvent)
    return count
  }
}
