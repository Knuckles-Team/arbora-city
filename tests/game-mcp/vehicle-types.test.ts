// spec: GAME-MCP
import { describe, it, expect } from 'vitest';
import type {
  VehicleType,
  VehicleCategory,
  VehicleControls,
  VehiclePhysics,
  VehicleCondition,
  VehicleInterior,
  Vehicle,
  VehicleEntryResult,
  VehicleHandler,
} from '../../src/mcp/mcp/vehicle/types.ts';

/** Construct a minimal Vehicle for testing */
function makeVehicle(overrides?: Partial<Vehicle>): Vehicle {
  return {
    id: 'veh-1',
    type: 'car',
    category: 'sedan',
    name: 'Test Car',
    controls: {
      throttle: 0,
      brake: 0,
      steering: 0,
      handbrake: false,
      gear: 0,
      headlights: false,
      horn: false,
      wipers: false,
    },
    physics: {
      speed: 0,
      velocity: { x: 0, y: 0, z: 0 },
      acceleration: { x: 0, y: 0, z: 0 },
      angularVelocity: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      onGround: true,
      onWater: false,
      onHelipad: false,
    },
    condition: {
      engineHealth: 100,
      bodyHealth: 100,
      fuelLevel: 100,
      maxFuel: 100,
      tireCondition: 100,
      overheated: false,
      locked: true,
      hotwired: false,
      stolen: false,
    },
    interior: {
      passengerCount: 0,
      trunkOpen: false,
      doors: { frontLeft: false, frontRight: false, rearLeft: false, rearRight: false },
      windows: {
        frontLeft: false, frontRight: false,
        rearLeft: false, rearRight: false,
        windshield: false, rearWindow: false,
      },
    },
    driverId: undefined,
    passengers: [],
    color: '#ffffff',
    customParts: [],
    sirenOn: false,
    lights: { sirens: false, flashers: false, spotlight: false },
    ...overrides,
  };
}

describe('GAME-MCP — VehicleType union', () => {
  it('should accept all valid vehicle types', () => {
    const types: VehicleType[] = ['car', 'motorcycle', 'boat', 'helicopter', 'truck', 'tank'];
    for (const t of types) {
      const v = makeVehicle({ type: t });
      expect(v.type).toBe(t);
    }
  });

  it('should construct a car vehicle', () => {
    const v = makeVehicle({ type: 'car' });
    expect(v.type).toBe('car');
  });

  it('should construct a motorcycle vehicle', () => {
    const v = makeVehicle({ type: 'motorcycle' });
    expect(v.type).toBe('motorcycle');
  });

  it('should construct a boat vehicle', () => {
    const v = makeVehicle({ type: 'boat' });
    expect(v.type).toBe('boat');
  });

  it('should construct a helicopter vehicle', () => {
    const v = makeVehicle({ type: 'helicopter' });
    expect(v.type).toBe('helicopter');
  });

  it('should construct a truck vehicle', () => {
    const v = makeVehicle({ type: 'truck' });
    expect(v.type).toBe('truck');
  });

  it('should construct a tank vehicle', () => {
    const v = makeVehicle({ type: 'tank' });
    expect(v.type).toBe('tank');
  });
});

describe('GAME-MCP — VehicleCategory union', () => {
  it('should accept all valid subtypes', () => {
    const categories: VehicleCategory[] = ['sedan', 'sport', 'suv', 'muscle', 'supercar'];
    for (const c of categories) {
      const v = makeVehicle({ category: c });
      expect(v.category).toBe(c);
    }
  });

  it('should allow undefined category', () => {
    const v = makeVehicle({ category: undefined });
    expect(v.category).toBeUndefined();
  });

  it('should accept no category override', () => {
    const v = makeVehicle();
    expect(v.category).toBe('sedan');
  });
});

describe('GAME-MCP — VehicleControls interface', () => {
  it('should have all control fields with correct defaults', () => {
    const v = makeVehicle();
    const c = v.controls;
    expect(c.throttle).toBe(0);
    expect(c.brake).toBe(0);
    expect(c.steering).toBe(0);
    expect(c.handbrake).toBe(false);
    expect(c.gear).toBe(0);
    expect(c.headlights).toBe(false);
    expect(c.horn).toBe(false);
    expect(c.wipers).toBe(false);
  });

  it('should allow updating controls', () => {
    const v = makeVehicle();
    v.controls.throttle = 0.75;
    v.controls.steering = 0.5;
    v.controls.brake = 0.3;
    v.controls.handbrake = true;
    v.controls.gear = 3;
    v.controls.headlights = true;
    v.controls.horn = true;
    v.controls.wipers = true;

    expect(v.controls.throttle).toBe(0.75);
    expect(v.controls.steering).toBe(0.5);
    expect(v.controls.brake).toBe(0.3);
    expect(v.controls.handbrake).toBe(true);
    expect(v.controls.gear).toBe(3);
    expect(v.controls.headlights).toBe(true);
    expect(v.controls.horn).toBe(true);
    expect(v.controls.wipers).toBe(true);
  });

  it('should reflect control changes on the vehicle object', () => {
    const v = makeVehicle();
    v.controls.headlights = !v.controls.headlights;
    expect(v.controls.headlights).toBe(true);
  });
});

describe('GAME-MCP — VehiclePhysics interface', () => {
  it('should have all physics fields with correct types', () => {
    const v = makeVehicle();
    const p = v.physics;
    expect(typeof p.speed).toBe('number');
    expect(typeof p.velocity).toBe('object');
    expect(typeof p.acceleration).toBe('object');
    expect(typeof p.angularVelocity).toBe('object');
    expect(typeof p.rotation).toBe('object');
    expect(typeof p.position).toBe('object');
    expect(typeof p.onGround).toBe('boolean');
    expect(typeof p.onWater).toBe('boolean');
    expect(typeof p.onHelipad).toBe('boolean');
  });

  it('should allow updating physics state', () => {
    const v = makeVehicle();
    v.physics.speed = 60;
    v.physics.velocity = { x: 10, y: 0, z: 5 };
    v.physics.position = { x: 100, y: 0, z: 200 };
    v.physics.onGround = false;

    expect(v.physics.speed).toBe(60);
    expect(v.physics.velocity.x).toBe(10);
    expect(v.physics.position.z).toBe(200);
    expect(v.physics.onGround).toBe(false);
  });

  it('should support vector component access', () => {
    const v = makeVehicle();
    v.physics.velocity.x = 1;
    v.physics.velocity.y = 2;
    v.physics.velocity.z = 3;
    expect(v.physics.velocity).toEqual({ x: 1, y: 2, z: 3 });
  });
});

describe('GAME-MCP — VehicleCondition interface', () => {
  it('should have all condition fields with correct defaults', () => {
    const v = makeVehicle();
    const c = v.condition;
    expect(c.engineHealth).toBe(100);
    expect(c.bodyHealth).toBe(100);
    expect(c.fuelLevel).toBe(100);
    expect(c.maxFuel).toBe(100);
    expect(c.tireCondition).toBe(100);
    expect(c.overheated).toBe(false);
    expect(c.locked).toBe(true);
    expect(c.hotwired).toBe(false);
    expect(c.stolen).toBe(false);
  });

  it('should allow updating condition state', () => {
    const v = makeVehicle();
    v.condition.engineHealth = 50;
    v.condition.fuelLevel = 25;
    v.condition.overheated = true;
    v.condition.stolen = true;

    expect(v.condition.engineHealth).toBe(50);
    expect(v.condition.fuelLevel).toBe(25);
    expect(v.condition.overheated).toBe(true);
    expect(v.condition.stolen).toBe(true);
  });

  it('should track hotwire state', () => {
    const v = makeVehicle();
    v.condition.hotwired = true;
    expect(v.condition.hotwired).toBe(true);
  });
});

describe('GAME-MCP — VehicleInterior interface', () => {
  it('should have all interior fields with correct defaults', () => {
    const v = makeVehicle();
    const i = v.interior;
    expect(i.passengerCount).toBe(0);
    expect(i.trunkOpen).toBe(false);
    expect(i.doors).toEqual({ frontLeft: false, frontRight: false, rearLeft: false, rearRight: false });
    expect(i.windows).toEqual({
      frontLeft: false, frontRight: false,
      rearLeft: false, rearRight: false,
      windshield: false, rearWindow: false,
    });
  });

  it('should allow opening/closing doors', () => {
    const v = makeVehicle();
    v.interior.doors.frontLeft = true;
    v.interior.doors.rearRight = true;

    expect(v.interior.doors.frontLeft).toBe(true);
    expect(v.interior.doors.rearRight).toBe(true);
    expect(v.interior.doors.frontRight).toBe(false);
    expect(v.interior.doors.rearLeft).toBe(false);
  });

  it('should allow updating window states', () => {
    const v = makeVehicle();
    v.interior.windows.windshield = true;
    v.interior.windows.frontLeft = true;

    expect(v.interior.windows.windshield).toBe(true);
    expect(v.interior.windows.frontLeft).toBe(true);
  });

  it('should allow updating trunk state', () => {
    const v = makeVehicle();
    v.interior.trunkOpen = true;
    expect(v.interior.trunkOpen).toBe(true);
  });

  it('should track passenger count', () => {
    const v = makeVehicle();
    v.interior.passengerCount = 3;
    expect(v.interior.passengerCount).toBe(3);
  });
});

describe('GAME-MCP — Vehicle interface', () => {
  it('should have all required fields', () => {
    const v = makeVehicle();
    expect(typeof v.id).toBe('string');
    expect(typeof v.type).toBe('string');
    expect(typeof v.name).toBe('string');
    expect(typeof v.controls).toBe('object');
    expect(typeof v.physics).toBe('object');
    expect(typeof v.condition).toBe('object');
    expect(typeof v.interior).toBe('object');
    expect(typeof v.color).toBe('string');
    expect(Array.isArray(v.customParts)).toBe(true);
    expect(Array.isArray(v.passengers)).toBe(true);
  });

  it('should allow updating optional fields', () => {
    const v = makeVehicle();
    v.driverId = 'player-1';
    v.passengers = ['player-2', 'player-3'];
    v.radioStation = '98.7 FM';
    v.sirenOn = true;
    v.lights.sirens = true;
    v.lights.spotlight = true;
    v.customParts = ['nitro', 'spoiler'];

    expect(v.driverId).toBe('player-1');
    expect(v.passengers).toEqual(['player-2', 'player-3']);
    expect(v.radioStation).toBe('98.7 FM');
    expect(v.sirenOn).toBe(true);
    expect(v.lights.sirens).toBe(true);
    expect(v.lights.spotlight).toBe(true);
    expect(v.customParts).toEqual(['nitro', 'spoiler']);
  });

  it('should allow updating color', () => {
    const v = makeVehicle();
    v.color = '#ff0000';
    expect(v.color).toBe('#ff0000');
  });

  it('should support optional radioStation', () => {
    const v = makeVehicle();
    expect(v.radioStation).toBeUndefined();
    v.radioStation = 'Jazz 101';
    expect(v.radioStation).toBe('Jazz 101');
  });

  it('should have all light states', () => {
    const v = makeVehicle();
    expect(typeof v.lights).toBe('object');
    expect(typeof v.lights.sirens).toBe('boolean');
    expect(typeof v.lights.flashers).toBe('boolean');
    expect(typeof v.lights.spotlight).toBe('boolean');
  });
});

describe('GAME-MCP — VehicleEntryResult interface', () => {
  it('should have all required fields with correct types', () => {
    const entry: VehicleEntryResult = {
      success: true,
      vehicleId: 'veh-1',
      driverId: 'player-1',
      seat: 'driver',
      locked: false,
    };
    expect(entry.success).toBe(true);
    expect(entry.vehicleId).toBe('veh-1');
    expect(entry.driverId).toBe('player-1');
    expect(entry.seat).toBe('driver');
    expect(entry.locked).toBe(false);
  });

  it('should support all seat types', () => {
    const seats: VehicleEntryResult['seat'][] = ['driver', 'passenger', 'rear'];
    for (const seat of seats) {
      const entry: VehicleEntryResult = {
        success: true,
        vehicleId: 'veh-1',
        driverId: 'player-1',
        seat,
        locked: false,
      };
      expect(entry.seat).toBe(seat);
    }
  });

  it('should support optional hotwired field', () => {
    const entry: VehicleEntryResult = {
      success: true,
      vehicleId: 'veh-1',
      driverId: 'player-1',
      seat: 'driver',
      locked: false,
      hotwired: true,
    };
    expect(entry.hotwired).toBe(true);
  });
});

describe('GAME-MCP — VehicleHandler type', () => {
  it('should accept an async function returning JsonValue', async () => {
    const handler: VehicleHandler = async (params) => {
      return { result: params };
    };
    const result = await handler({ speed: 60 });
    expect(result).toEqual({ result: { speed: 60 } });
  });

  it('should accept a handler that returns a JsonRpcResponse-like object', async () => {
    const handler: VehicleHandler = async () => {
      return { jsonrpc: '2.0', result: { ok: true }, id: 1 };
    };
    const result = await handler({});
    expect(result).toEqual({ jsonrpc: '2.0', result: { ok: true }, id: 1 });
  });

  it('should accept a handler that returns an array', async () => {
    const handler: VehicleHandler = async () => {
      return [{ x: 1 }, { y: 2 }];
    };
    const result = await handler({});
    expect(Array.isArray(result)).toBe(true);
  });

  it('should accept a handler that returns null', async () => {
    const handler: VehicleHandler = async () => {
      return null;
    };
    const result = await handler({});
    expect(result).toBeNull();
  });
});
