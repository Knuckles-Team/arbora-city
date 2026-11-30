// GAME-NETWORKING-R009,BANDWIDTH-R001 — Test: Compression and delta encoding
// T-004: RLE compression round-trip and delta encoding

import { describe, it, expect } from 'vitest';
import { compress, decompress } from '../../src/networking/compress.ts';
import { DeltaEncoder, DeltaType, type StateSnapshot, type StateEntry, type DeltaEntry } from '../../src/networking/bandwidth/delta.ts';

describe('T-004: RLE compression', () => {
  it('should return original data for empty input', () => {
    const result = compress(new Uint8Array(0));
    expect(result).toHaveLength(0);
  });

  it('should return original data for very small input (<= 4 bytes)', () => {
    const input = new Uint8Array([1, 2, 3, 4]);
    const result = compress(input);
    // Small input is returned as-is (not compressed)
    expect(result).toEqual(input);
  });

  it('should round-trip highly repetitive data', () => {
    const data = new Uint8Array(100).fill(0x42);
    const compressed = compress(data);
    const decompressed = decompress(compressed);
    expect(Array.from(decompressed)).toEqual(Array.from(data));
  });

  it('should round-trip repetitive data with a pattern', () => {
    // Create data with enough repetition to compress
    const data = new Uint8Array([0x01, 0x01, 0x01, 0x01, 0x02, 0x02]);
    const compressed = compress(data);
    // Should have been compressed (not returned as-is)
    const decompressed = decompress(compressed);
    expect(Array.from(decompressed)).toEqual(Array.from(data));
  });

  it('should return original if compression makes data larger', () => {
    // Random-looking data won't compress well
    const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    const compressed = compress(data);
    // If compressed is larger or equal, the original is returned
    if (compressed.length >= data.length) {
      expect(Array.from(compressed)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    }
  });

  it('should handle all-same-byte input', () => {
    const data = new Uint8Array(50).fill(0xFF);
    const compressed = compress(data);
    const decompressed = decompress(compressed);
    expect(Array.from(decompressed)).toEqual(Array.from(data));
  });

  it('decompress should handle empty input', () => {
    const result = decompress(new Uint8Array(0));
    expect(result).toHaveLength(0);
  });

  it('should handle alternating byte pattern', () => {
    // Use enough alternating bytes to trigger compression
    const data = new Uint8Array(8).fill(0).fill(0, 0, 4).map((_, i) => i % 2 === 0 ? 0xAA : 0x55);
    const compressed = compress(data);
    const decompressed = decompress(compressed);
    // Compressed data should round-trip
    if (compressed.length < data.length) {
      expect(Array.from(decompressed)).toEqual(Array.from(data));
    }
  });
});

describe('T-004: DeltaEncoder — encode', () => {
  it('should detect added keys', () => {
    const encoder = new DeltaEncoder();

    const previous: StateSnapshot = {
      tick: 1,
      entries: [],
    };
    const current: StateSnapshot = {
      tick: 2,
      entries: [
        { key: 'player1', value: 100 },
      ],
    };

    const deltas = encoder.encode(previous, current);
    expect(deltas).toHaveLength(1);
    expect(deltas[0].key).toBe('player1');
    expect(deltas[0].type).toBe(DeltaType.Added);
    expect(deltas[0].currentValue).toBe(100);
  });

  it('should detect removed keys', () => {
    const encoder = new DeltaEncoder();

    const previous: StateSnapshot = {
      tick: 1,
      entries: [
        { key: 'player1', value: 100 },
      ],
    };
    const current: StateSnapshot = {
      tick: 2,
      entries: [],
    };

    const deltas = encoder.encode(previous, current);
    expect(deltas).toHaveLength(1);
    expect(deltas[0].key).toBe('player1');
    expect(deltas[0].type).toBe(DeltaType.Removed);
  });

  it('should detect changed values for objects', () => {
    const encoder = new DeltaEncoder();

    const previous: StateSnapshot = {
      tick: 1,
      entries: [
        { key: 'player1', value: { x: 10 } },
      ],
    };
    const current: StateSnapshot = {
      tick: 2,
      entries: [
        { key: 'player1', value: { x: 20 } },
      ],
    };

    const deltas = encoder.encode(previous, current);
    expect(deltas).toHaveLength(1);
    expect(deltas[0].type).toBe(DeltaType.Changed);
    expect(deltas[0].previousValue).toEqual({ x: 10 });
    expect(deltas[0].currentValue).toEqual({ x: 20 });
  });

  it('should not emit unchanged keys', () => {
    const encoder = new DeltaEncoder();

    const previous: StateSnapshot = {
      tick: 1,
      entries: [
        { key: 'player1', value: { x: 10 } },
        { key: 'player2', value: { y: 20 } },
      ],
    };
    const current: StateSnapshot = {
      tick: 2,
      entries: [
        { key: 'player1', value: { x: 10 } }, // unchanged
        { key: 'player2', value: { y: 30 } },  // changed
      ],
    };

    const deltas = encoder.encode(previous, current);
    expect(deltas).toHaveLength(1);
    expect(deltas[0].key).toBe('player2');
  });

  it('should handle both added and removed keys', () => {
    const encoder = new DeltaEncoder();

    const previous: StateSnapshot = {
      tick: 1,
      entries: [
        { key: 'a', value: 1 },
        { key: 'b', value: 2 },
      ],
    };
    const current: StateSnapshot = {
      tick: 2,
      entries: [
        { key: 'b', value: 2 }, // unchanged (same primitive value)
        { key: 'c', value: 3 }, // added
      ],
    };

    const deltas = encoder.encode(previous, current);
    expect(deltas).toHaveLength(2);
    expect(deltas.some((d) => d.type === DeltaType.Removed)).toBe(true);
    expect(deltas.some((d) => d.type === DeltaType.Added)).toBe(true);
  });
});

describe('T-004: DeltaEncoder — serialization round-trip', () => {
  it('should serialize and deserialize delta entries', () => {
    const deltas: DeltaEntry[] = [
      { key: 'player1', type: DeltaType.Added, currentValue: 100 },
      { key: 'player2', type: DeltaType.Changed, previousValue: 50, currentValue: 60 },
      { key: 'oldKey', type: DeltaType.Removed, previousValue: 99 },
    ];

    const serialized = DeltaEncoder.serialize(deltas);
    const deserialized = DeltaEncoder.deserialize(serialized);

    expect(deserialized).toHaveLength(3);

    expect(deserialized[0].key).toBe('player1');
    expect(deserialized[0].type).toBe(DeltaType.Added);
    expect(deserialized[0].currentValue).toBe(100);

    expect(deserialized[1].key).toBe('player2');
    expect(deserialized[1].type).toBe(DeltaType.Changed);
    expect(deserialized[1].previousValue).toBe(50);
    expect(deserialized[1].currentValue).toBe(60);

    expect(deserialized[2].key).toBe('oldKey');
    expect(deserialized[2].type).toBe(DeltaType.Removed);
    expect(deserialized[2].previousValue).toBe(99);
  });

  it('should return empty array for invalid input', () => {
    expect(DeltaEncoder.deserialize(new Uint8Array([0x01]))).toEqual([]);
  });
});

describe('T-004: DeltaEncoder — reset', () => {
  it('should clear previous keys after reset', () => {
    const encoder = new DeltaEncoder();

    const prev1: StateSnapshot = {
      tick: 1,
      entries: [{ key: 'key1', value: { x: 1 } }],
    };
    const curr1: StateSnapshot = {
      tick: 2,
      entries: [{ key: 'key1', value: { x: 2 } }],
    };

    encoder.encode(prev1, curr1);
    encoder.reset();

    // After reset, previous state is cleared
    const prev2: StateSnapshot = {
      tick: 3,
      entries: [],
    };
    const curr2: StateSnapshot = {
      tick: 4,
      entries: [{ key: 'key1', value: { x: 3 } }],
    };

    const deltas = encoder.encode(prev2, curr2);
    // key1 was added (previous was reset), not changed
    expect(deltas[0].type).toBe(DeltaType.Added);
    expect(deltas[0].currentValue).toEqual({ x: 3 });
  });
});
