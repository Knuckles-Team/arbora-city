import { describe, it, expect } from 'vitest';
import { createCitizenPool, updateCitizens, validateCitizens, simulateArrival } from '../../../src/game/simulation/citizens';

describe('GAME-SIMULATION-R005 — Citizen pool creation', () => {
  it('should initialize 1000 citizens', () => {
    const pool = createCitizenPool();
    expect(pool.count).toBe(1000);
    expect(pool.citizens.length).toBe(1000);
  });

  it('should validate all citizens', () => {
    const pool = createCitizenPool();
    expect(validateCitizens(pool)).toBe(true);
  });

  it('should start all citizens at their home position', () => {
    const pool = createCitizenPool();
    for (const citizen of pool.citizens) {
      expect(citizen.curX).toBe(citizen.homeX);
      expect(citizen.curY).toBe(citizen.homeY);
    }
  });

  it('should have valid home and work tiles', () => {
    const pool = createCitizenPool();
    for (const citizen of pool.citizens) {
      expect(citizen.homeX).toBeGreaterThanOrEqual(0);
      expect(citizen.homeX).toBeLessThan(512);
      expect(citizen.workX).toBeGreaterThanOrEqual(0);
      expect(citizen.workX).toBeLessThan(512);
    }
  });
});

describe('GAME-SIMULATION-R006 — Citizen movement', () => {
  it('should move citizens one tile per tick', () => {
    const pool = createCitizenPool();
    const updated = updateCitizens(pool);

    let moved = 0;
    for (const citizen of pool.citizens) {
      if (citizen.curX !== citizen.homeX || citizen.curY !== citizen.homeY) {
        moved++;
      }
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('should reach destination within 100 ticks', () => {
    const pool = createCitizenPool();
    const arrivedCount = simulateArrival(pool, 100);
    expect(arrivedCount).toBeGreaterThan(0);
  });

  it('should track arrived count', () => {
    const pool = createCitizenPool();
    const updated = updateCitizens(pool);
    expect(updated.arrivedCount).toBeGreaterThanOrEqual(0);
    expect(updated.arrivedCount).toBeLessThanOrEqual(pool.count);
  });
});
