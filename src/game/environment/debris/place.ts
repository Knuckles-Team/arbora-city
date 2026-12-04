// CITY-RENDER-R005.6 — Debris placement

import { type DebrisType, type DebrisInstance } from '../types';
import type { Position3 } from '../types';
import { getDebrisTypeRegistry } from './define';

import { dcos, dsin } from '../../../engine/arch/detmath'
/**
 * Debris placement manager.
 */
export class DebrisPlacer {
  private instances: DebrisInstance[] = [];
  private maxInstances = 200;

  /** Place a debris instance at the given position. */
  place(
    type: DebrisType,
    position: Position3,
    scale?: number,
    rotationY?: number
  ): DebrisInstance | null {
    if (this.instances.length >= this.maxInstances) return null;

    const reg = getDebrisTypeRegistry();
    const config = reg.getConfig(type);
    if (!config) return null;

    // Pick a random scale within the configured range
    const scaleVal =
      scale ??
      config.scaleRange[0] +
        Math.random() * (config.scaleRange[1] - config.scaleRange[0]);
    const rotY = rotationY ?? Math.random() * Math.PI * 2;

    const instance: DebrisInstance = {
      type,
      position: { ...position },
      rotationY: rotY,
      scale: scaleVal,
      animated: false,
      phaseOffset: Math.random() * Math.PI * 2,
    };

    this.instances.push(instance);
    return instance;
  }

  /** Place multiple debris instances in an area. */
  placeArea(
    type: DebrisType,
    center: Position3,
    radius: number,
    count: number
  ): DebrisInstance[] {
    const placed: DebrisInstance[] = [];
    for (let i = 0; i < count; i++) {
      if (this.instances.length >= this.maxInstances) break;

      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius;
      const position: Position3 = {
        x: center.x + dcos(angle) * dist,
        y: center.y, // Ground level
        z: center.z + dsin(angle) * dist,
      };
      const instance = this.place(type, position);
      if (instance) placed.push(instance);
    }
    return placed;
  }

  /** Get all placed instances. */
  getInstances(): ReadonlyArray<DebrisInstance> {
    return this.instances;
  }

  /** Remove a specific instance. */
  remove(instance: DebrisInstance): boolean {
    const idx = this.instances.indexOf(instance);
    if (idx >= 0) {
      this.instances.splice(idx, 1);
      return true;
    }
    return false;
  }

  /** Clear all placed debris. */
  clear(): void {
    this.instances = [];
  }

  /** Get count of instances by type. */
  countByType(type: DebrisType): number {
    return this.instances.filter((i) => i.type === type).length;
  }
}

let placer: DebrisPlacer | null = null;

/** Get or create the singleton debris placer. */
export function getDebrisPlacer(): DebrisPlacer {
  if (!placer) {
    placer = new DebrisPlacer();
  }
  return placer;
}
