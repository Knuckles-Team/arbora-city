/**
 * @file test-crafting-engine-station
 * spec: GAME-CRAFTING-ENGINE-R007
 */
import { describe, it, expect } from 'vitest';
import {
  registerStation,
  getStation,
  canCraftAtStation,
  isPlayerNearStation,
  isStationUsable,
  getAllStations,
  removeStation,
  setStationBroken,
} from '../../src/crafting/engine/station';

let suffix = 0;
function uid(): string {
  return `-uc-${++suffix}`;
}

const makeStation = (id: string): { id: string; position: { x: number; y: number; z: number }; recipeIds: string[]; isBroken: boolean; level: number } => ({
  id,
  position: { x: 0, y: 0, z: 0 },
  recipeIds: [],
  isBroken: false,
  level: 1,
});

describe('registerStation and getStation', () => {
  it('registers and retrieves a station', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));

    const retrieved = getStation(id);
    expect(retrieved).not.toBeNull();
    expect(retrieved!.id).toBe(id);
    expect(retrieved!.level).toBe(1);
  });

  it('returns null for non-existent station', () => {
    expect(getStation('ghost_station' + uid())).toBeNull();
  });

  it('overwrites station with same ID', () => {
    const id = 'anvil' + uid();
    registerStation(makeStation(id));
    registerStation({ ...makeStation(id), level: 3 });

    const retrieved = getStation(id);
    expect(retrieved!.level).toBe(3);
  });
});

describe('canCraftAtStation (R007)', () => {
  it('returns true when recipe is in station recipe list', () => {
    const id = 'forge' + uid();
    const recipeId = 'iron_sword' + uid();
    const recipeId2 = 'steel_axe' + uid();
    registerStation({ ...makeStation(id), recipeIds: [recipeId, recipeId2] });
    expect(canCraftAtStation(id, recipeId)).toBe(true);
    expect(canCraftAtStation(id, recipeId2)).toBe(true);
  });

  it('returns false when recipe is not in station recipe list', () => {
    const id = 'forge' + uid();
    const recipeId = 'sword' + uid();
    registerStation({ ...makeStation(id), recipeIds: [recipeId] });
    expect(canCraftAtStation(id, 'bow' + uid())).toBe(false);
  });

  it('returns true when station has no recipe restrictions (empty list)', () => {
    const id = 'open_workshop' + uid();
    registerStation(makeStation(id));
    expect(canCraftAtStation(id, 'anything' + uid())).toBe(true);
  });

  it('returns false for non-existent station', () => {
    expect(canCraftAtStation('ghost' + uid(), 'sword' + uid())).toBe(false);
  });

  it('returns false when station is broken', () => {
    const id = 'broken_forge' + uid();
    const recipeId = 'sword' + uid();
    registerStation({ ...makeStation(id), recipeIds: [recipeId] });
    setStationBroken(id, true);
    expect(canCraftAtStation(id, recipeId)).toBe(false);
  });
});

describe('isPlayerNearStation', () => {
  it('returns true when player is within range', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 0, y: 0, z: 0 },
    };
    expect(isPlayerNearStation(station, { x: 3, y: 0, z: 0 }, 5)).toBe(true);
  });

  it('returns true when player is exactly at range boundary', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 0, y: 0, z: 0 },
    };
    expect(isPlayerNearStation(station, { x: 3, y: 4, z: 0 }, 5)).toBe(true);
  });

  it('returns false when player is beyond range', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 0, y: 0, z: 0 },
    };
    expect(isPlayerNearStation(station, { x: 10, y: 0, z: 0 }, 5)).toBe(false);
  });

  it('uses default range of 5 when not specified', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 0, y: 0, z: 0 },
    };
    expect(isPlayerNearStation(station, { x: 3, y: 4, z: 0 })).toBe(true);
  });

  it('handles 3D distance correctly', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 0, y: 0, z: 0 },
    };
    expect(isPlayerNearStation(station, { x: 1, y: 2, z: 2 }, 3)).toBe(true);
    expect(isPlayerNearStation(station, { x: 2, y: 2, z: 2 }, 3)).toBe(false);
  });

  it('returns true when player is at the same position as station', () => {
    const station = {
      ...makeStation('forge' + uid()),
      position: { x: 5, y: 5, z: 5 },
    };
    expect(isPlayerNearStation(station, { x: 5, y: 5, z: 5 }, 5)).toBe(true);
  });
});

describe('isStationUsable', () => {
  it('returns true for a working station', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));
    expect(isStationUsable(id)).toBe(true);
  });

  it('returns false for a broken station', () => {
    const id = 'broken_forge' + uid();
    registerStation(makeStation(id));
    setStationBroken(id, true);
    expect(isStationUsable(id)).toBe(false);
  });

  it('returns false for non-existent station', () => {
    expect(isStationUsable('ghost' + uid())).toBe(false);
  });
});

describe('getAllStations', () => {
  it('returns all registered stations including ours', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));

    const stations = getAllStations();
    expect(stations.length).toBeGreaterThanOrEqual(1);

    const ids = stations.map((s) => s.id);
    expect(ids).toContain(id);
  });

  it('returns a copy (modifying external array does not affect internal state)', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));

    const before = getAllStations().length;

    // Modifying the returned array should not affect internal state
    const stations = getAllStations();
    stations.length = 0;

    const after = getAllStations().length;
    expect(after).toBeGreaterThanOrEqual(before);
    expect(stations.length).toBe(0);
  });
});

describe('removeStation', () => {
  it('removes an existing station and returns true', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));
    expect(removeStation(id)).toBe(true);
    expect(getStation(id)).toBeNull();
  });

  it('returns false for non-existent station', () => {
    expect(removeStation('ghost' + uid())).toBe(false);
  });
});

describe('setStationBroken', () => {
  it('sets a station as broken', () => {
    const id = 'forge' + uid();
    registerStation(makeStation(id));
    expect(setStationBroken(id, true)).toBe(true);
    expect(getStation(id)!.isBroken).toBe(true);
  });

  it('sets a station as not broken', () => {
    const id = 'forge' + uid();
    registerStation({ ...makeStation(id), isBroken: true });
    expect(setStationBroken(id, false)).toBe(true);
    expect(getStation(id)!.isBroken).toBe(false);
  });

  it('returns false for non-existent station', () => {
    expect(setStationBroken('ghost' + uid(), true)).toBe(false);
  });
});
