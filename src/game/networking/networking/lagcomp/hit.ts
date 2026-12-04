// <CITY-ONLINE-R003.3>
import type { StateRewinder } from './rewind.js';

/** Corrects hit detection by testing against rewound target positions. */
export class HitCorrection {
  private readonly rewinder: StateRewinder;
  private readonly radius: number;
  constructor(rewinder: StateRewinder, radius = 0.5) { this.rewinder = rewinder; this.radius = radius; }
  /** True when the shot point lies within the target's radius at the client's action time. */
  isHit(targetId: string, shot: { x: number; y: number; z: number }, clientTime: number): boolean {
    const p = this.rewinder.positionAt(targetId, clientTime);
    if (!p) return false;
    return Math.sqrt((p.x - shot.x) * (p.x - shot.x) + (p.y - shot.y) * (p.y - shot.y) + (p.z - shot.z) * (p.z - shot.z)) <= this.radius;
  }
}
