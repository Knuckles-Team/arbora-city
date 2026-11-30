// spec: TRAFFIC-R002
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../src/city/traffic/generate.js', () => {
  const tileIndex = (x: number, y: number, width: number) => y * width + x;
  const isValidPosition = (x: number, y: number, width: number, height: number) =>
    x >= 0 && x < width && y >= 0 && y < height;
  return {
    tileIndex,
    isValidPosition,
    generateTraffic: () => [],
    getVehiclesOnRoadSegment: () => [],
    countByDirection: () => ({ 0: 0, 1: 0, 2: 0, 3: 0 }),
  };
});

import {
  simulateVehicleFlow,
  isVehicleOnRoad,
  respawnStalledVehicle,
} from '../../src/city/traffic/flow';

function makeRoadMap(width: number, height: number, roadIndices: number[] = []) {
  const isRoad = new Array(width * height).fill(0);
  for (const idx of roadIndices) {
    if (idx >= 0 && idx < isRoad.length) isRoad[idx] = 1;
  }
  return { width, height, isRoad };
}

describe('TRAFFIC-R002 — Simulate vehicle flow', () => {
  it('should move vehicles on road tiles', () => {
    // Make the entire map road tiles so vehicle can always move
    const roadTiles: number[] = [];
    for (let i = 0; i < 64 * 64; i++) roadTiles.push(i);
    const map = makeRoadMap(64, 64, roadTiles);
    const vehicle: any = { tileIndex: 0, direction: 1, stalled: false };
    const moved = simulateVehicleFlow([vehicle], map as any);
    expect(moved).toBe(1);
    expect(vehicle.tileIndex).toBe(64);
  });

  it('should not move stalled vehicles', () => {
    const map = makeRoadMap(64, 64);
    const vehicle: any = { tileIndex: 0, direction: 1, stalled: true };
    const moved = simulateVehicleFlow([vehicle], map as any);
    expect(moved).toBe(0);
    expect(vehicle.tileIndex).toBe(0);
  });

  it('should move vehicles in all directions', () => {
    const roadTiles: number[] = [];
    for (let i = 0; i < 64 * 64; i++) roadTiles.push(i);
    const map = makeRoadMap(64, 64, roadTiles);
    const v0: any = { tileIndex: 64, direction: 0, stalled: false };
    simulateVehicleFlow([v0], map as any);
    expect(v0.tileIndex).toBe(0);
    const v2: any = { tileIndex: 1, direction: 2, stalled: false };
    simulateVehicleFlow([v2], map as any);
    expect(v2.tileIndex).toBe(0);
    const v3: any = { tileIndex: 0, direction: 3, stalled: false };
    simulateVehicleFlow([v3], map as any);
    expect(v3.tileIndex).toBe(1);
  });

  it('should return count of moved vehicles', () => {
    const roadTiles: number[] = [];
    for (let i = 0; i < 64 * 64; i++) roadTiles.push(i);
    const map = makeRoadMap(64, 64, roadTiles);
    const v1: any = { tileIndex: 0, direction: 1, stalled: false, id: 1 };
    const v2: any = { tileIndex: 0, direction: 1, stalled: true, id: 2 };
    const moved = simulateVehicleFlow([v1, v2], map as any);
    expect(moved).toBe(1);
  });
});

describe('TRAFFIC-R002 — Is vehicle on road', () => {
  it('should return true when on road tile', () => {
    const map = makeRoadMap(64, 64, [0, 1, 2]);
    expect(isVehicleOnRoad({ tileIndex: 0 } as any, map as any)).toBeTruthy();
  });

  it('should return false when not on road tile', () => {
    const map = makeRoadMap(64, 64);
    expect(isVehicleOnRoad({ tileIndex: 100 } as any, map as any)).toBeFalsy();
  });

  it('should return false for out-of-bounds index', () => {
    const map = makeRoadMap(64, 64);
    expect(isVehicleOnRoad({ tileIndex: -1 } as any, map as any)).toBeFalsy();
    expect(isVehicleOnRoad({ tileIndex: 5000 } as any, map as any)).toBeFalsy();
  });
});

describe('TRAFFIC-R002 — Respawn stalled vehicle', () => {
  it('should respawn at a road tile', () => {
    const map = makeRoadMap(64, 64, [0, 1, 2, 64, 65]);
    const vehicle: any = { tileIndex: 100, stalled: true, id: 1 };
    respawnStalledVehicle(vehicle, map as any, 42);
    expect(vehicle.stalled).toBe(false);
  });

  it('should use seed + id for deterministic placement', () => {
    const roadTiles: number[] = [];
    for (let i = 0; i < 64 * 64; i++) roadTiles.push(i);
    const map = makeRoadMap(64, 64, roadTiles);
    const v1: any = { tileIndex: 200, stalled: true, id: 1 };
    const v2: any = { tileIndex: 200, stalled: true, id: 2 };
    respawnStalledVehicle(v1, map as any, 42);
    respawnStalledVehicle(v2, map as any, 42);
    expect(v1.tileIndex).not.toBe(v2.tileIndex);
  });

  it('should leave stalled if no road tiles', () => {
    const map = makeRoadMap(64, 64);
    const vehicle: any = { tileIndex: 200, stalled: true };
    respawnStalledVehicle(vehicle, map as any, 42);
    expect(vehicle.stalled).toBe(true);
  });
});
