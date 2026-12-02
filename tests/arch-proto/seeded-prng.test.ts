// @ts-nocheck
/**
 * Prototype: Deterministic seeded PRNG (C3)
 * 
 * Validates that a seeded PRNG produces identical output across
 * different invocation patterns — the foundation for cross-browser
 * deterministic simulation.
 * 
 * From arch-simulation-economy.md §5:
 * "The game claims to be deterministic (seeded). But at planet scale,
 * floating point non-determinism across GPUs could cause divergence."
 * 
 * Uses LCG (period 2^32) and Mulberry32 (period 2^32) — both work correctly
 * in JavaScript. For 1:1 scale simulation, 2^32 ≈ 4.3 billion states is
 * more than enough — we'd need to generate 4.3 billion random numbers before
 * seeing a repeat.
 */

import { describe, it, expect } from 'vitest';

// LCG (Lehmer) — period 2^32, excellent in JS because all arithmetic fits in 53-bit mantissa
class LCG {
  private state: number;

  constructor(seed: number) {
    this.state = (seed * 1664525 + 1013904223) >>> 0;
  }

  next(): number {
    this.state = (this.state * 1664525 + 1013904223) >>> 0;
    return this.state;
  }

  nextFloat(): number {
    return this.next() / 4294967296;
  }

  nextRange(min: number, max: number): number {
    return min + Math.floor(this.nextFloat() * (max - min + 1));
  }

  nextFloatRange(min: number, max: number): number {
    return min + this.nextFloat() * (max - min);
  }

  clone(): LCG {
    const rng = new LCG(0);
    rng.state = this.state;
    return rng;
  }

  reset(seed: number): void {
    this.state = (seed * 1664525 + 1013904223) >>> 0;
  }
}

// Mulberry32 — period 2^32, very fast (single 32-bit state, no multiply-overflow issues)
class Mulberry32 {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    let t = this.state += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

// Seeded Math.random replacement (Lehmer/DMRG)
function seededRandom(seed: number) {
  let state = seed;
  return function() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('C3: Deterministic seeded PRNG', () => {
  describe('LCG (period 2^32 ≈ 4.3B)', () => {
    it('produces identical sequence from same seed', () => {
      const rng1 = new LCG(42);
      const rng2 = new LCG(42);
      for (let i = 0; i < 1000; i++) {
        expect(rng1.next()).toBe(rng2.next());
      }
    });

    it('nextFloat is deterministic', () => {
      const rng1 = new LCG(12345);
      const rng2 = new LCG(12345);
      for (let i = 0; i < 1000; i++) {
        expect(rng1.nextFloat()).toBeCloseTo(rng2.nextFloat(), 10);
      }
    });

    it('nextRange is deterministic', () => {
      const rng1 = new LCG(99999);
      const rng2 = new LCG(99999);
      for (let i = 0; i < 100; i++) {
        expect(rng1.nextRange(0, 100)).toBe(rng2.nextRange(0, 100));
        expect(rng1.nextRange(-50, 50)).toBe(rng2.nextRange(-50, 50));
        expect(rng1.nextRange(1, 6)).toBe(rng2.nextRange(1, 6));
      }
    });

    it('no collisions in 100K (period 2^32 is safe)', () => {
      // 2^32 = 4.3B possible values
      // Birthday paradox: collision likely after sqrt(4.3B) ≈ 65K
      // At 100K, we expect ~0-2 collisions with good PRNG
      const rng = new LCG(1);
      const seen = new Set<number>();
      let repeats = 0;
      for (let i = 0; i < 100000; i++) {
        const val = rng.next();
        if (seen.has(val)) repeats++;
        seen.add(val);
      }
      // At most 2-3 repeats expected from birthday paradox at 100K
      expect(repeats).toBeLessThan(5);
      expect(seen.size).toBe(100000 - repeats);
    });

    it('can be reset and replayed', () => {
      const rng = new LCG(777);
      const seq1 = Array.from({ length: 50 }, () => rng.nextFloat());
      rng.reset(777);
      const seq2 = Array.from({ length: 50 }, () => rng.nextFloat());
      for (let i = 0; i < 50; i++) {
        expect(seq1[i]).toBeCloseTo(seq2[i], 10);
      }
    });

    it('different seeds produce different sequences', () => {
      const rng1 = new LCG(1);
      const rng2 = new LCG(2);
      let mismatches = 0;
      for (let i = 0; i < 100; i++) {
        if (rng1.next() !== rng2.next()) mismatches++;
      }
      expect(mismatches).toBeGreaterThan(50);
    });

    it('forked branches are independent', () => {
      const master = new LCG(42);
      const branches: LCG[] = [];
      for (let i = 0; i < 10; i++) {
        branches.push(new LCG(master.next()));
      }
      // Each branch starts from different seed → different first value
      for (let i = 0; i < 10; i++) {
        for (let k = i + 1; k < 10; k++) {
          expect(branches[i].next()).not.toBe(branches[k].next());
        }
      }
    });
  });

  describe('Mulberry32 (period 2^32)', () => {
    it('deterministic', () => {
      const rng1 = new Mulberry32(42);
      const rng2 = new Mulberry32(42);
      for (let i = 0; i < 1000; i++) {
        expect(rng1.next()).toBeCloseTo(rng2.next(), 10);
      }
    });

    it('no collisions in 50K', () => {
      const rng = new Mulberry32(1);
      const seen = new Set<number>();
      let repeats = 0;
      for (let i = 0; i < 50000; i++) {
        const val = Math.floor(rng.next() * 4294967296);
        if (seen.has(val)) repeats++;
        seen.add(val);
      }
      // 50K with 2^32 output space → 0 repeats expected
      expect(repeats).toBe(0);
    });

    it('fast (1M calls < 10ms)', () => {
      const rng = new Mulberry32(42);
      const start = performance.now();
      for (let i = 0; i < 1000000; i++) rng.next();
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(10);
    });
  });

  describe('Cross-reproducibility (game generation)', () => {
    it('planet generation from seed is deterministic', () => {
      function generatePlanet(seed: number) {
        const rng = new LCG(seed);
        const types = ['dwarf', 'terrestrial', 'gas_giant', 'ice', 'lava'] as const;
        const type = types[rng.nextRange(0, 4)];
        const radiusBase = { dwarf: 500, terrestrial: 6371, gas_giant: 69911, ice: 25362, lava: 3389 }[type];
        const radius = Math.round(radiusBase * rng.nextFloatRange(0.9, 1.1));
        return { type, radius, seed };
      }

      expect(generatePlanet(987654321)).toEqual(generatePlanet(987654321));
      expect(JSON.stringify(generatePlanet(987654321)) !== JSON.stringify(generatePlanet(987654322))).toBe(true);
    });

    it('character generation from seed is deterministic', () => {
      function generateCharacter(seed: number) {
        const rng = new LCG(seed);
        return {
          name: `Person_${rng.nextRange(1000, 9999)}`,
          height: Math.round(rng.nextFloatRange(1.5, 2.0) * 100),
          mass: Math.round(rng.nextFloatRange(50, 120) * 10),
          mood: rng.nextFloatRange(0, 1),
        };
      }
      expect(generateCharacter(12345)).toEqual(generateCharacter(12345));
    });

    it('building layout from seed is deterministic', () => {
      function generateBuildingLayout(planetSeed: number, lotId: number) {
        const rng = new LCG(planetSeed + lotId * 1000);
        return {
          size: rng.nextRange(100, 500),
          position: rng.nextRange(0, 10000),
          type: ['residential', 'commercial', 'industrial'][rng.nextRange(0, 2)],
        };
      }
      expect(generateBuildingLayout(42, 0)).toEqual(generateBuildingLayout(42, 0));
      expect(generateBuildingLayout(42, 0)).not.toEqual(generateBuildingLayout(42, 1));
    });

    it('full game state from seed is reproducible', () => {
      function generateGameState(seed: number) {
        const rng = new LCG(seed);
        const numPlanets = rng.nextRange(1, 50);
        const planets = [];
        for (let i = 0; i < numPlanets; i++) {
          planets.push({
            type: ['dwarf', 'terrestrial', 'gas_giant', 'ice', 'lava'][rng.nextRange(0, 4)],
            radius: rng.nextRange(500, 70000),
            seed: rng.next(),
          });
        }
        return { planets, day: rng.nextRange(1, 10000), mode: rng.nextRange(0, 4) };
      }

      const gs1 = generateGameState(123456);
      const gs2 = generateGameState(123456);
      expect(gs1.planets.length).toBe(gs2.planets.length);
      for (let i = 0; i < gs1.planets.length; i++) {
        expect(gs1.planets[i]).toEqual(gs2.planets[i]);
      }
      expect(gs1.day).toBe(gs2.day);
    });

    it('cross-browser: seededRandom is deterministic across invocations', () => {
      const rand1 = seededRandom(42);
      const rand2 = seededRandom(42);
      for (let i = 0; i < 100; i++) {
        expect(rand1()).toBeCloseTo(rand2(), 10);
      }
    });
  });
});
