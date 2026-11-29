// <GAME-NETWORKING-LAG-COMP-R001>
import type { PositionSnapshot, StateHistory } from './history.js';

/** Rewinds server state to the moment a client acted. */
export class StateRewinder {
  private readonly history: StateHistory;
  constructor(history: StateHistory) { this.history = history; }
  /** Interpolated position of an entity at `time`, or null when history does not cover it. */
  positionAt(entityId: string, time: number): PositionSnapshot | null {
    const list = this.history.get(entityId);
    if (list.length === 0 || time < list[0]!.time) return null;
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1]!; const b = list[i]!;
      if (time <= b.time) {
        const t = b.time === a.time ? 0 : (time - a.time) / (b.time - a.time);
        return { tick: a.tick, time, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
      }
    }
    return list[list.length - 1] ?? null;
  }
}
