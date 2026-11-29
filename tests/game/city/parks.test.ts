import { describe, it, expect } from 'vitest';
import { ParkManager, ParkObjectType } from '../../../src/game/city/city/parks/parks.js';

describe('GAME-CITY-PARKS-R001 — Park placement', () => {
  it('should place a park', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Central Park');
    expect(park).not.toBeNull();
    expect(park?.name).toBe('Central Park');
    expect(park?.width).toBe(8);
    expect(park?.height).toBe(8);
  });

  it('should not place parks smaller than 4x4', () => {
    const manager = new ParkManager();
    const park = manager.placePark(0, 0, 2, 2, 'Tiny Park');
    expect(park).toBeNull();
  });

  it('should not place parks outside the map', () => {
    const manager = new ParkManager();
    const park = manager.placePark(500, 500, 20, 20, 'Out of bounds');
    expect(park).toBeNull();
  });

  it('should not exceed max parks (30)', () => {
    const manager = new ParkManager();
    const parks: ReturnType<typeof manager['placePark']>[] = [];
    for (let i = 0; i < 35; i++) {
      parks.push(manager.placePark(i * 10, i * 10, 4, 4, `Park ${i}`));
    }
    expect(parks.filter(Boolean).length).toBe(30);
  });
});

describe('GAME-CITY-PARKS-R002 — Park objects', () => {
  it('should add a bench to a park', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Park')!;
    const obj = manager.addObject(park.id, ParkObjectType.Bench, 12, 12);
    expect(obj).not.toBeNull();
    expect(obj?.type).toBe(ParkObjectType.Bench);
  });

  it('should not add objects outside park bounds', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Park')!;
    const obj = manager.addObject(park.id, ParkObjectType.Bench, 5, 5);
    expect(obj).toBeNull();
  });
});

describe('GAME-CITY-PARKS-R003 — Park activities', () => {
  it('should start an activity', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Park')!;
    const activity = manager.startActivity(park.id, 'Running', 12, 12, 100);
    expect(activity).not.toBeNull();
    expect(activity?.active).toBe(true);
  });

  it('should tick down activity duration', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Park')!;
    manager.startActivity(park.id, 'Running', 12, 12, 5);
    manager.tickActivities();
    expect(manager.getParkById(park.id)?.activities[0]?.remaining).toBe(4);
  });
});

describe('GAME-CITY-PARKS-R004 — Park NPCs', () => {
  it('should spawn an NPC in a park', () => {
    const manager = new ParkManager();
    const park = manager.placePark(10, 10, 8, 8, 'Park')!;
    const npc = manager.spawnNPC(park.id, 12, 12, 'walking');
    expect(npc).not.toBeNull();
    expect(npc?.visible).toBe(true);
  });
});
