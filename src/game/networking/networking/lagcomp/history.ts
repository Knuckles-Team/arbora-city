// <GAME-NETWORKING-LAG-COMP-R004>
export interface PositionSnapshot { tick: number; time: number; x: number; y: number; z: number; }

/** Stores a bounded history of entity positions for rewinding. */
export class StateHistory {
  private readonly byEntity = new Map<string, PositionSnapshot[]>();
  private readonly capacity: number;
  constructor(capacity = 128) { this.capacity = capacity; }
  record(entityId: string, snap: PositionSnapshot): void {
    const list = this.byEntity.get(entityId) ?? [];
    list.push(snap);
    if (list.length > this.capacity) list.shift();
    this.byEntity.set(entityId, list);
  }
  get(entityId: string): readonly PositionSnapshot[] { return this.byEntity.get(entityId) ?? []; }
  /** Drop snapshots older than `before`. Returns how many were removed. */
  prune(before: number): number {
    let removed = 0;
    for (const [id, list] of this.byEntity) {
      const kept = list.filter((s) => s.time >= before);
      removed += list.length - kept.length;
      this.byEntity.set(id, kept);
    }
    return removed;
  }
}
