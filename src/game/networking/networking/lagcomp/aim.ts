// <CITY-ONLINE-R003.3>
import type { StateRewinder } from './rewind.js';

/** Corrects aim by leading the target to its rewound position. */
export class AimCorrection {
  private readonly rewinder: StateRewinder;
  constructor(rewinder: StateRewinder) { this.rewinder = rewinder; }
  /** Direction (unit vector) from the origin to the target's rewound position, or null when unknown. */
  aimDirection(targetId: string, origin: { x: number; y: number; z: number }, clientTime: number): { x: number; y: number; z: number } | null {
    const p = this.rewinder.positionAt(targetId, clientTime);
    if (!p) return null;
    const dx = p.x - origin.x; const dy = p.y - origin.y; const dz = p.z - origin.z;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return len === 0 ? { x: 0, y: 0, z: 0 } : { x: dx / len, y: dy / len, z: dz / len };
  }
}
