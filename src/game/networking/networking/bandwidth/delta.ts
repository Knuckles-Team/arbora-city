// GAME-NETWORKING-BANDWIDTH-R001 — Delta encoding
// Encode only the differences between consecutive state snapshots.

/**
 * Represents a key-value pair in a game state.
 */
export interface StateEntry {
  key: string;
  value: unknown;
}

/** A snapshot of game state as ordered key-value pairs. */
export interface StateSnapshot {
  tick: number;
  entries: StateEntry[];
}

/** Delta encoding type. */
export const DeltaType = {
  Unchanged: 0,
  Changed: 1,
  Added: 2,
  Removed: 3,
} as const;
export type DeltaType = (typeof DeltaType)[keyof typeof DeltaType];

/** A delta entry describing the change to one state key. */
export interface DeltaEntry {
  key: string;
  type: DeltaType;
  previousValue?: unknown;
  currentValue?: unknown;
}

/**
 * DeltaEncoder computes the differences between two state snapshots.
 * Only changed, added, and removed entries are returned.
 */
export class DeltaEncoder {
  private previousKeys = new Map<string, unknown>();

  /**
   * Encode a delta from the previous state to the current state.
   * Returns only entries that changed, were added, or were removed.
   */
  encode(previous: StateSnapshot, current: StateSnapshot): DeltaEntry[] {
    this.previousKeys.clear();

    for (const entry of previous.entries) {
      this.previousKeys.set(entry.key, entry.value);
    }

    const deltas: DeltaEntry[] = [];
    const currentKeys = new Set<string>();

    for (const entry of current.entries) {
      currentKeys.add(entry.key);
      const prevValue = this.previousKeys.get(entry.key);

      if (prevValue === undefined) {
        deltas.push({ key: entry.key, type: DeltaType.Added, currentValue: entry.value });
      } else if (this.valuesDiffer(prevValue, entry.value)) {
        deltas.push({
          key: entry.key,
          type: DeltaType.Changed,
          previousValue: prevValue,
          currentValue: entry.value,
        });
      }
    }

    for (const [key] of this.previousKeys) {
      if (!currentKeys.has(key)) {
        deltas.push({ key, type: DeltaType.Removed, previousValue: this.previousKeys.get(key) });
      }
    }

    return deltas;
  }

  /**
   * Compute the size of the delta vs full state.
   * Used to decide whether to send a delta or full snapshot.
   */
  getCompressionRatio(previous: StateSnapshot, current: StateSnapshot): number {
    const deltas = this.encode(previous, current);
    const deltaSize = deltas.length * 40; // estimated bytes per delta entry
    const fullSize = current.entries.length * 64; // estimated bytes per full entry

    if (fullSize === 0) return 0;
    return deltaSize / fullSize;
  }

  /** Serialize delta entries to a compact binary buffer. */
  static serialize(deltas: DeltaEntry[]): Uint8Array {
    // Simple binary format: [count][entry...]
    // Each entry: [keyLen(1)][key...][type(1)][hasPrev(1)][prevLen(2)][prev...][hasCur(1)][curLen(2)][cur...]
    const sizeEstimate = 1 + deltas.length * 100; // rough estimate
    const buf = new Uint8Array(sizeEstimate);
    const view = new DataView(buf.buffer);
    let offset = 0;

    view.setUint16(offset, deltas.length, true);
    offset += 2;

    for (const d of deltas) {
      const keyBytes = new TextEncoder().encode(d.key);
      view.setUint8(offset, keyBytes.length);
      offset += 1;
      buf.set(keyBytes, offset);
      offset += keyBytes.length;

      view.setUint8(offset, d.type);
      offset += 1;

      if (d.previousValue !== undefined) {
        view.setUint8(offset, 1);
        offset += 1;
        const prevStr = JSON.stringify(d.previousValue);
        view.setUint16(offset, prevStr.length, true);
        offset += 2;
        const prevBytes = new TextEncoder().encode(prevStr);
        buf.set(prevBytes, offset);
        offset += prevBytes.length;
      } else {
        view.setUint8(offset, 0);
        offset += 1;
      }

      if (d.currentValue !== undefined) {
        view.setUint8(offset, 1);
        offset += 1;
        const curStr = JSON.stringify(d.currentValue);
        view.setUint16(offset, curStr.length, true);
        offset += 2;
        const curBytes = new TextEncoder().encode(curStr);
        buf.set(curBytes, offset);
        offset += curBytes.length;
      } else {
        view.setUint8(offset, 0);
        offset += 1;
      }
    }

    return buf.slice(0, offset);
  }

  /** Deserialize delta entries from a binary buffer. */
  static deserialize(data: Uint8Array): DeltaEntry[] {
    if (data.length < 2) return [];

    const view = new DataView(data.buffer);
    let offset = 0;
    const count = view.getUint16(offset, true);
    offset += 2;

    const deltas: DeltaEntry[] = [];

    for (let i = 0; i < count && offset < data.length; i++) {
      const keyLen = data[offset++];
      const keyBytes = data.slice(offset, offset + keyLen);
      offset += keyLen;
      const key = new TextDecoder().decode(keyBytes);

      const type = view.getUint8(offset++);
      const hasPrev = view.getUint8(offset++) === 1;
      let previousValue: unknown = undefined;
      if (hasPrev) {
        const prevLen = view.getUint16(offset, true);
        offset += 2;
        const prevBytes = data.slice(offset, offset + prevLen);
        offset += prevLen;
        previousValue = JSON.parse(new TextDecoder().decode(prevBytes));
      }

      const hasCur = view.getUint8(offset++) === 1;
      let currentValue: unknown = undefined;
      if (hasCur) {
        const curLen = view.getUint16(offset, true);
        offset += 2;
        const curBytes = data.slice(offset, offset + curLen);
        offset += curBytes.length;
        currentValue = JSON.parse(new TextDecoder().decode(curBytes));
      }

      deltas.push({ key, type: type as DeltaType, previousValue, currentValue });
    }

    return deltas;
  }

  /** Compare two values for equality (handles primitives and simple objects). */
  private valuesDiffer(a: unknown, b: unknown): boolean {
    if (a === b) return false;
    if (a === null || b === null) return true;
    if (typeof a !== typeof b) return true;
    if (typeof a === 'object') {
      if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return true;
        for (let i = 0; i < a.length; i++) {
          if (this.valuesDiffer(a[i], b[i])) return true;
        }
        return false;
      }
      return JSON.stringify(a) !== JSON.stringify(b);
    }
    return false;
  }

  /**
   * Reset the encoder state. Call when a full state sync is needed.
   */
  reset(): void {
    this.previousKeys.clear();
  }
}
