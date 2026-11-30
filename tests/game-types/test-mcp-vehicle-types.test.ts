// spec: GAME-MCP
import { describe, it, expect } from 'vitest';
import {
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

describe('GAME-MCP — VehicleType', () => {
  it('should be a union of vehicle types', () => {
    const types: VehicleType[] = [
      'car', 'motorcycle', 'boat', 'helicopter', 'truck', 'tank',
    ];
    for (const t of types) {
      expect(() => { const v: VehicleType = t; }).not.toThrow();
    }
  });
});

describe('GAME-MCP — VehicleCategory', () => {
  it('should be a union of car subcategories', () => {
    const categories: VehicleCategory[] = ['sedan', 'sport', 'suv', 'muscle', 'supercar'];
    for (const c of categories) {
      expect(() => { const v: VehicleCategory = c; }).not.toThrow();
    }
  });
});

describe('GAME-MCP — VehicleControls', () => {
  it('should have throttle, brake, steering, handbrake, gear, and UI controls', () => {
    const controls: VehicleControls = {
      throttle: 0.5,
      brake: 0,
      steering: 0.3,
      handbrake: false,
      gear: 1,
      headlights: true,
      horn: false,
      wipers: false,
    };
    expect(controls.throttle).toBe(0.5);
    expect(controls.brake).toBe(0);
    expect(controls.gear).toBe(1);
    expect(controls.headlights).toBe(true);
  });

  it('should support all boolean controls', () => {
    const controls: VehicleControls = {
      throttle: 0, brake: 0, steering: 0, handbrake: true,
      gear: 0, headlights: false, horn: true, wipers: true,
    };
    expect(controls.handbrake).toBe(true);
    expect(controls.horn).toBe(true);
    expect(controls.wipers).toBe(true);
  });
});

describe('GAME-MCP — VehiclePhysics', () => {
  it('should have position, velocity, and acceleration vectors', () => {
    const physics: VehiclePhysics = {
      speed: 60,
      velocity: { x: 10, y: 0, z: 0 },
      acceleration: { x: 0, y: 0, z: 0 },
      angularVelocity: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      onGround: true,
      onWater: false,
      onHelipad: false,
    };
    expect(physics.speed).toBe(60);
    expect(physics.onGround).toBe(true);
    expect(physics.velocity.x).toBe(10);
  });
});

describe('GAME-MCP — VehicleCondition', () => {
  it('should have health, fuel, and ownership fields', () => {
    const condition: VehicleCondition = {
      engineHealth: 100,
      bodyHealth: 80,
      fuelLevel: 50,
      maxFuel: 100,
      tireCondition: 90,
      overheated: false,
      locked: true,
      hotwired: false,
      stolen: false,
    };
    expect(condition.engineHealth).toBe(100);
    expect(condition.fuelLevel).toBe(50);
    expect(condition.maxFuel).toBe(100);
    expect(condition.locked).toBe(true);
  });
});

describe('GAME-MCP — VehicleInterior', () => {
  it('should have passenger count and door/window states', () => {
    const interior: VehicleInterior = {
      passengerCount: 2,
      trunkOpen: false,
      doors: { frontLeft: false, frontRight: false, rearLeft: false, rearRight: false },
      windows: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true, windshield: true, rearWindow: true },
    };
    expect(interior.passengerCount).toBe(2);
    expect(interior.trunkOpen).toBe(false);
    expect(interior.doors.frontLeft).toBe(false);
    expect(interior.windows.windshield).toBe(true);
  });

  it('should support open doors and windows', () => {
    const interior: VehicleInterior = {
      passengerCount: 0,
      trunkOpen: true,
      doors: { frontLeft: true, frontRight: true, rearLeft: false, rearRight: false },
      windows: { frontLeft: false, frontRight: false, rearLeft: true, rearRight: true, windshield: true, rearWindow: true },
    };
    expect(interior.trunkOpen).toBe(true);
    expect(interior.doors.frontLeft).toBe(true);
    expect(interior.windows.frontLeft).toBe(false);
  });
});

describe('GAME-MCP — Vehicle', () => {
  it('should have id, type, controls, physics, condition, and interior', () => {
    const vehicle: Vehicle = {
      id: 'v1',
      type: 'car',
      category: 'sedan',
      name: 'My Sedan',
      controls: { throttle: 0, brake: 0, steering: 0, handbrake: false, gear: 0, headlights: false, horn: false, wipers: false },
      physics: { speed: 0, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, angularVelocity: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, onGround: true, onWater: false, onHelipad: false },
      condition: { engineHealth: 100, bodyHealth: 100, fuelLevel: 100, maxFuel: 100, tireCondition: 100, overheated: false, locked: false, hotwired: false, stolen: false },
      interior: { passengerCount: 0, trunkOpen: false, doors: { frontLeft: false, frontRight: false, rearLeft: false, rearRight: false }, windows: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true, windshield: true, rearWindow: true } },
      driverId: 'player-1',
      passengers: [],
      color: 'red',
      customParts: [],
      sirenOn: false,
      lights: { sirens: false, flashers: false, spotlight: false },
    };
    expect(vehicle.id).toBe('v1');
    expect(vehicle.type).toBe('car');
    expect(vehicle.category).toBe('sedan');
    expect(vehicle.name).toBe('My Sedan');
    expect(vehicle.driverId).toBe('player-1');
    expect(vehicle.color).toBe('red');
  });

  it('should allow optional category and radioStation', () => {
    const vehicle: Vehicle = {
      id: 'v2', type: 'tank', name: 'Tank',
      controls: { throttle: 0, brake: 0, steering: 0, handbrake: false, gear: 0, headlights: false, horn: false, wipers: false },
      physics: { speed: 0, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, angularVelocity: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, onGround: true, onWater: false, onHelipad: false },
      condition: { engineHealth: 100, bodyHealth: 100, fuelLevel: 100, maxFuel: 100, tireCondition: 100, overheated: false, locked: false, hotwired: false, stolen: false },
      interior: { passengerCount: 0, trunkOpen: false, doors: { frontLeft: false, frontRight: false, rearLeft: false, rearRight: false }, windows: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true, windshield: true, rearWindow: true } },
      passengers: [],
      color: 'green',
      customParts: [],
      sirenOn: true,
      lights: { sirens: true, flashers: false, spotlight: false },
    };
    expect(vehicle.category).toBeUndefined();
    expect(vehicle.radioStation).toBeUndefined();
  });
});

describe('GAME-MCP — VehicleEntryResult', () => {
  it('should have success, vehicleId, driverId, and seat', () => {
    const result: VehicleEntryResult = {
      success: true,
      vehicleId: 'v1',
      driverId: 'player-1',
      seat: 'driver',
      locked: false,
    };
    expect(result.success).toBe(true);
    expect(result.vehicleId).toBe('v1');
    expect(result.seat).toBe('driver');
  });

  it('should support optional hotwired flag', () => {
    const result: VehicleEntryResult = {
      success: true, vehicleId: 'v1', driverId: 'player-1',
      seat: 'passenger', locked: true, hotwired: false,
    };
    expect(result.seat).toBe('passenger');
    expect(result.hotwired).toBe(false);
  });

  it('should support rear seat', () => {
    const result: VehicleEntryResult = {
      success: true, vehicleId: 'v1', driverId: 'player-2',
      seat: 'rear', locked: false,
    };
    expect(result.seat).toBe('rear');
  });
});

describe('GAME-MCP — VehicleHandler type', () => {
  it('should be a function type accepting params and returning a Promise', async () => {
    const handler: VehicleHandler = async (_params) => ({ data: 'ok' });
    const result = await handler({});
    expect(result).toEqual({ data: 'ok' });
  });

  it('should return a JsonRpcResponse-like object', async () => {
    const handler: VehicleHandler = async (_params) => ({
      jsonrpc: '2.0', id: 1, result: { success: true },
    });
    const result = await handler({ vehicleId: 'v1' });
    expect(result).toHaveProperty('jsonrpc');
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('result');
  });
});
