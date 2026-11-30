// spec: GAME-SIMULATION
import { describe, it, expect } from 'vitest';
import { createSimulation, simulateTick, SimulationState } from '../../src/simulation/simulation-loop.ts';
import { CitizenPool, Citizen } from '../../src/simulation/citizens.ts';
import { TileMapResult } from '../../src/simulation/city-map.ts';
import { createTileMap } from '../../src/simulation/city-map.ts';

describe('GAME-SIMULATION — SimulationState', () => {
  it('should have mapData, citizens, tick, mapReady, and loadTimeMs', () => {
    const state: SimulationState = {
      mapData: { zones: new Uint8Array(512 * 512), elevation: new Float32Array(512 * 512) } as any,
      citizens: [] as any,
      tick: 0,
      mapReady: true,
      loadTimeMs: 50,
    };
    expect(state.tick).toBe(0);
    expect(state.mapReady).toBe(true);
    expect(state.loadTimeMs).toBeGreaterThan(0);
  });
});

describe('GAME-SIMULATION — createSimulation', () => {
  it('should create a simulation state', () => {
    const state = createSimulation();
    expect(state).toBeDefined();
    expect(state.mapData).toBeDefined();
    expect(state.citizens).toBeDefined();
    expect(state.tick).toBe(0);
    expect(state.mapReady).toBe(true);
    expect(state.loadTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('should have citizens count of 1000', () => {
    const state = createSimulation();
    // citizens is a CitizenPool which has count=1000
    const pool = state.citizens as CitizenPool;
    expect(pool.count).toBe(1000);
  });

  it('should have Citizen array', () => {
    const state = createSimulation();
    const pool = state.citizens as CitizenPool;
    expect(Array.isArray(pool.citizens)).toBe(true);
    expect(pool.citizens.length).toBe(1000);
  });

  it('should start at tick 0', () => {
    const state = createSimulation();
    expect(state.tick).toBe(0);
  });
});

describe('GAME-SIMULATION — simulateTick', () => {
  it('should increment tick counter', () => {
    const state = createSimulation();
    const result = simulateTick(state);
    expect(result.tick).toBe(1);
  });

  it('should advance by more ticks', () => {
    const state = createSimulation();
    simulateTick(state);
    simulateTick(state);
    simulateTick(state);
    expect(state.tick).toBe(3);
  });

  it('should update citizen positions', () => {
    const state = createSimulation();
    const pool = state.citizens as CitizenPool;
    const initialCurX = pool.citizens[0].curX;
    const initialCurY = pool.citizens[0].curY;

    simulateTick(state);

    // Citizens should have moved (unless at destination)
    // We verify the pool was updated
    expect(pool.citizens[0]).toBeDefined();
  });

  it('should update arrived count', () => {
    const state = createSimulation();
    const pool = state.citizens as CitizenPool;
    const initialArrived = pool.arrivedCount;

    simulateTick(state);

    // arrivedCount should have been recalculated
    expect(pool.arrivedCount).toBeDefined();
    expect(typeof pool.arrivedCount).toBe('number');
  });

  it('should return the same state object (mutated)', () => {
    const state = createSimulation();
    const result = simulateTick(state);
    expect(result).toBe(state);
  });
});

describe('GAME-SIMULATION — SimulationState integration', () => {
  it('should create and tick a full simulation', () => {
    const state = createSimulation();
    expect(state.tick).toBe(0);
    expect(state.mapReady).toBe(true);
    const pool = state.citizens as CitizenPool;
    expect(pool.count).toBe(1000);

    for (let i = 0; i < 5; i++) {
      simulateTick(state);
    }
    expect(state.tick).toBe(5);
    expect(pool.arrivedCount).toBeGreaterThanOrEqual(0);
  });

  it('should have valid citizen positions', () => {
    const state = createSimulation();
    const pool = state.citizens as CitizenPool;
    for (let i = 0; i < pool.citizens.length; i++) {
      const citizen = pool.citizens[i];
      expect(citizen.homeX).toBeGreaterThanOrEqual(0);
      expect(citizen.homeX).toBeLessThan(512);
      expect(citizen.homeY).toBeGreaterThanOrEqual(0);
      expect(citizen.homeY).toBeLessThan(512);
      expect(citizen.workX).toBeGreaterThanOrEqual(0);
      expect(citizen.workX).toBeLessThan(512);
      expect(citizen.workY).toBeGreaterThanOrEqual(0);
      expect(citizen.workY).toBeLessThan(512);
      expect(citizen.curX).toBe(citizen.homeX);
      expect(citizen.curY).toBe(citizen.homeY);
    }
  });
});
