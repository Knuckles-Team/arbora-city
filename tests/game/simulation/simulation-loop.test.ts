import { describe, it, expect } from 'vitest';
import { createSimulation, simulateTick } from '../../../src/game/simulation/simulation-loop';

describe('GAME-SIMULATION — Simulation loop', () => {
  it('should create a simulation state', () => {
    const state = createSimulation();
    expect(state.mapReady).toBe(true);
    expect(state.citizens.count).toBe(1000);
    expect(state.tick).toBe(0);
    expect(state.loadTimeMs).toBeLessThan(300);
  });

  it('should advance tick on simulateTick', () => {
    const state = createSimulation();
    const updated = simulateTick(state);
    expect(updated.tick).toBe(1);
  });

  it('should update citizen positions each tick', () => {
    const state = createSimulation();
    for (let i = 0; i < 10; i++) {
      simulateTick(state);
    }
    let moved = 0;
    for (const citizen of state.citizens.citizens) {
      if (citizen.curX !== citizen.homeX || citizen.curY !== citizen.homeY) {
        moved++;
      }
    }
    expect(moved).toBeGreaterThan(0);
  });
});
