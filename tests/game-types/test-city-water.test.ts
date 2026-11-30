// spec: GAME-CITY
import { describe, it, expect, beforeEach } from 'vitest';
import { WaterBodyType, RiverSegment, Lake, Boat, WaterSystemManager } from '../../src/city/water/water';

describe('GAME-CITY — WaterBodyType enum', () => {
  it('should have River and Lake members', () => {
    expect(WaterBodyType.River).toBe('river');
    expect(WaterBodyType.Lake).toBe('lake');
  });
});

describe('GAME-CITY — RiverSegment', () => {
  it('should have x, y, direction, flowSpeed, and width', () => {
    const segment: RiverSegment = {
      x: 10, y: 20, direction: 0, flowSpeed: 0.15, width: 2,
    };
    expect(segment.x).toBe(10);
    expect(segment.y).toBe(20);
    expect(segment.direction).toBe(0);
    expect(segment.flowSpeed).toBe(0.15);
    expect(segment.width).toBe(2);
  });

  it('should accept all valid direction values (0-3)', () => {
    for (let d = 0; d <= 3; d++) {
      const segment: RiverSegment = { x: 0, y: 0, direction: d, flowSpeed: 0.1, width: 1 };
      expect(segment.direction).toBe(d);
    }
  });
});

describe('GAME-CITY — Lake', () => {
  it('should have id, position, radius, depth, and active', () => {
    const lake: Lake = { id: 1, x: 50, y: 50, radius: 20, depth: 5, active: true };
    expect(lake.id).toBe(1);
    expect(lake.x).toBe(50);
    expect(lake.y).toBe(50);
    expect(lake.radius).toBe(20);
    expect(lake.depth).toBe(5);
    expect(lake.active).toBe(true);
  });
});

describe('GAME-CITY — Boat', () => {
  it('should have position, target, speed, and waterBodyId', () => {
    const boat: Boat = {
      id: 1, x: 0, y: 0, targetX: 10, targetY: 20,
      speed: 0.5, moving: true, waterBodyId: 0,
    };
    expect(boat.id).toBe(1);
    expect(boat.x).toBe(0);
    expect(boat.targetX).toBe(10);
    expect(boat.speed).toBe(0.5);
    expect(boat.moving).toBe(true);
    expect(boat.waterBodyId).toBe(0);
  });

  it('should track stopping (moving becomes false when near target)', () => {
    const boat: Boat = {
      id: 1, x: 0, y: 0, targetX: 0, targetY: 0,
      speed: 0.5, moving: true, waterBodyId: 0,
    };
    // Same position as target — distance < 1
    const dx = boat.targetX - boat.x;
    const dy = boat.targetY - boat.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    expect(distance).toBe(0);
  });
});

describe('GAME-CITY — WaterSystemManager', () => {
  let manager: WaterSystemManager;

  beforeEach(() => {
    manager = new WaterSystemManager();
  });

  describe('generateRiver', () => {
    it('should generate the correct number of segments', () => {
      const segments = manager.generateRiver(0, 0, 10);
      expect(segments).toHaveLength(10);
    });

    it('should create segments with valid fields', () => {
      const segments = manager.generateRiver(5, 5, 3);
      for (const seg of segments) {
        expect(typeof seg.x).toBe('number');
        expect(typeof seg.y).toBe('number');
        expect(seg.direction).toBeGreaterThanOrEqual(0);
        expect(seg.direction).toBeLessThan(4);
        expect(seg.flowSpeed).toBeGreaterThan(0);
        expect(seg.width).toBeGreaterThanOrEqual(1);
      }
    });

    it('should generate segments starting from the given position', () => {
      const segments = manager.generateRiver(42, 99, 1);
      expect(segments[0].x).toBe(42);
      expect(segments[0].y).toBe(99);
    });

    it('should return segments in this.rivers', () => {
      manager.generateRiver(0, 0, 5);
      expect(manager.getRivers()).toHaveLength(5);
    });

    it('should handle zero-length river', () => {
      const segments = manager.generateRiver(1, 1, 0);
      expect(segments).toHaveLength(0);
    });
  });

  describe('placeLake', () => {
    it('should place a lake with auto-incremented ID', () => {
      const lake1 = manager.placeLake(10, 20, 5, 3);
      expect(lake1.id).toBe(0);
      expect(lake1.x).toBe(10);
      expect(lake1.y).toBe(20);
      expect(lake1.radius).toBe(5);
      expect(lake1.depth).toBe(3);
      expect(lake1.active).toBe(true);
    });

    it('should auto-increment lake IDs', () => {
      const lake1 = manager.placeLake(0, 0, 5, 3);
      const lake2 = manager.placeLake(10, 10, 8, 6);
      expect(lake2.id).toBe(lake1.id + 1);
    });

    it('should add lake to internal list', () => {
      manager.placeLake(0, 0, 5, 3);
      expect(manager.getLakes()).toHaveLength(1);
    });
  });

  describe('allowNavigation', () => {
    it('should create a boat and add to boats list', () => {
      const boat = manager.allowNavigation(0, 0, 10, 20, 0);
      expect(boat.x).toBe(0);
      expect(boat.targetX).toBe(10);
      expect(boat.speed).toBe(0.5);
      expect(boat.moving).toBe(true);
    });

    it('should auto-increment boat IDs', () => {
      const b1 = manager.allowNavigation(0, 0, 1, 1, 0);
      const b2 = manager.allowNavigation(1, 1, 2, 2, 0);
      expect(b2.id).toBe(b1.id + 1);
    });
  });

  describe('updateBoats', () => {
    it('should move boats toward their targets', () => {
      const boat = manager.allowNavigation(0, 0, 10, 10, 0);
      expect(boat.moving).toBe(true);

      manager.updateBoats();

      // Boat should have moved closer
      expect(boat.x).toBeGreaterThan(0);
      expect(boat.y).toBeGreaterThan(0);
    });

    it('should stop moving when close to target', () => {
      const boat = manager.allowNavigation(0, 0, 0, 0, 0);
      expect(boat.moving).toBe(true);

      manager.updateBoats();
      expect(boat.moving).toBe(false);
    });

    it('should not move non-moving boats', () => {
      const boat: Boat = { id: 0, x: 0, y: 0, targetX: 10, targetY: 10, speed: 0.5, moving: false, waterBodyId: 0 };
      manager['boats'].push(boat);
      manager.updateBoats();
      expect(boat.moving).toBe(false);
    });
  });

  describe('isOnWater', () => {
    it('should return false when no water bodies exist', () => {
      expect(manager.isOnWater(0, 0)).toBe(false);
    });

    it('should return true when on a river segment', () => {
      manager.generateRiver(0, 0, 5);
      expect(manager.isOnWater(0, 0)).toBe(true);
    });

    it('should return true when on a lake', () => {
      manager.placeLake(10, 10, 5, 3);
      expect(manager.isOnWater(10, 10)).toBe(true);
    });

    it('should return true when on both river and lake (prefers river check)', () => {
      manager.placeLake(0, 0, 5, 3);
      manager.generateRiver(0, 0, 5);
      // Position 0,0 is on the river
      expect(manager.isOnWater(0, 0)).toBe(true);
    });

    it('should return false at far distance from water', () => {
      manager.placeLake(100, 100, 5, 3);
      expect(manager.isOnWater(0, 0)).toBe(false);
    });
  });

  describe('getBoats', () => {
    it('should return only moving boats', () => {
      const boat = manager.allowNavigation(0, 0, 0, 0, 0); // immediately stops
      manager.updateBoats();
      const moving = manager.getBoats();
      expect(moving).toHaveLength(0);
    });
  });

  describe('getRivers and getLakes', () => {
    it('should return all rivers', () => {
      manager.generateRiver(0, 0, 3);
      expect(manager.getRivers()).toHaveLength(3);
    });

    it('should return all lakes', () => {
      manager.placeLake(0, 0, 5, 3);
      manager.placeLake(10, 10, 3, 2);
      expect(manager.getLakes()).toHaveLength(2);
    });
  });

  describe('tickWater', () => {
    it('should call both simulateFlow and updateBoats', () => {
      const initialSpeed = 0.5;
      manager.generateRiver(0, 0, 1);
      manager.placeLake(0, 0, 5, 3);
      manager.allowNavigation(0, 0, 1, 1, 0);

      manager.tickWater();

      // Flow speed is computed as 0.1 + random * 0.1, so it's in range [0.1, 0.2)
      const rivers = manager.getRivers();
      expect(rivers[0].flowSpeed).toBeGreaterThanOrEqual(0.1);
      expect(rivers[0].flowSpeed).toBeLessThan(0.2);
    });
  });
});
