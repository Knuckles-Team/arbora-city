// spec: GAME-BUILDINGS
import { describe, it, expect } from 'vitest';
import {
  Vector3,
  DoorState,
  InteriorDoor,
  Room,
  Furniture,
  InteractiveObject,
  PointLight,
  SpawnedNpc,
  Staircase,
  Elevator,
} from '../../src/buildings/types.ts';

describe('GAME-BUILDINGS — Vector3', () => {
  it('should have x, y, z as numbers', () => {
    const v: Vector3 = { x: 1, y: 2, z: 3 };
    expect(v.x).toBe(1);
    expect(v.y).toBe(2);
    expect(v.z).toBe(3);
  });

  it('should handle zero coordinates', () => {
    const v: Vector3 = { x: 0, y: 0, z: 0 };
    expect(v.x).toBe(0);
    expect(v.y).toBe(0);
    expect(v.z).toBe(0);
  });

  it('should handle negative coordinates', () => {
    const v: Vector3 = { x: -5, y: 10, z: -3 };
    expect(v.x).toBe(-5);
    expect(v.y).toBe(10);
    expect(v.z).toBe(-3);
  });
});

describe('GAME-BUILDINGS — DoorState', () => {
  it('should construct a minimal DoorState', () => {
    const door: DoorState = {
      id: 'door-1',
      buildingId: 'building-1',
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      isOpen: false,
      isLocked: false,
      locked: false,
      jammed: false,
      jammedAt: 0,
      health: 100,
      destroyed: false,
      canOpen: true,
      canClose: true,
      canLock: true,
      canUnlock: true,
      canJam: true,
      canUnjam: true,
      canDestroy: true,
      playerCanInteract: true,
    };
    expect(door.id).toBe('door-1');
    expect(door.buildingId).toBe('building-1');
    expect(door.isOpen).toBe(false);
    expect(door.isLocked).toBe(false);
  });

  it('should allow optional roomId', () => {
    const door: DoorState = {
      id: 'door-exterior', buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 }, rotation: 0,
      isOpen: false, isLocked: false, locked: false, jammed: false,
      jammedAt: 0, health: 100, destroyed: false,
      canOpen: true, canClose: true, canLock: true, canUnlock: true,
      canJam: true, canUnjam: true, canDestroy: true, playerCanInteract: true,
    };
    expect(door.roomId).toBeUndefined();
  });

  it('should allow optional key and code requirements', () => {
    const door: DoorState = {
      id: 'door-key', buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 }, rotation: 0,
      isOpen: false, isLocked: false, locked: false, jammed: false,
      jammedAt: 0, health: 100, destroyed: false,
      canOpen: true, canClose: true, canLock: true, canUnlock: true,
      canJam: true, canUnjam: true, canDestroy: true, playerCanInteract: true,
      requiredKey: 'key-master', requiredCode: null, keyRequired: true, codeRequired: false,
    };
    expect(door.requiredKey).toBe('key-master');
    expect(door.requiredCode).toBeNull();
  });

  it('should handle auto-close properties', () => {
    const door: DoorState = {
      id: 'door-auto', buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 }, rotation: 0,
      isOpen: false, isLocked: false, locked: false, jammed: false,
      jammedAt: 0, health: 100, destroyed: false,
      canOpen: true, canClose: true, canLock: true, canUnlock: true,
      canJam: true, canUnjam: true, canDestroy: true, playerCanInteract: true,
      autoCloseEnabled: true, autoCloseTimeout: 5000, autoCloseActive: true,
    };
    expect(door.autoCloseEnabled).toBe(true);
    expect(door.autoCloseTimeout).toBe(5000);
  });
});

describe('GAME-BUILDINGS — InteriorDoor', () => {
  it('should extend DoorState with fromRoomId, toRoomId, and interior', () => {
    const door: InteriorDoor = {
      id: 'interior-1',
      buildingId: 'b1',
      fromRoomId: 'room-a',
      toRoomId: 'room-b',
      interior: true,
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      isOpen: false, isLocked: false, locked: false, jammed: false,
      jammedAt: 0, health: 100, destroyed: false,
      canOpen: true, canClose: true, canLock: true, canUnlock: true,
      canJam: true, canUnjam: true, canDestroy: true, playerCanInteract: true,
    };
    expect(door.fromRoomId).toBe('room-a');
    expect(door.toRoomId).toBe('room-b');
    expect(door.interior).toBe(true);
  });
});

describe('GAME-BUILDINGS — Room', () => {
  it('should have all required room fields', () => {
    const room: Room = {
      id: 'room-1',
      buildingId: 'b1',
      floor: 0,
      type: 'living',
      position: { x: 0, z: 0, width: 10, depth: 10, height: 3 },
      doors: [],
      furniture: [],
      interactiveObjects: [],
      connectedRooms: ['room-2'],
      isLit: true,
      ambientLight: 0.5,
      pointLights: [],
      spawnedNpcs: [],
    };
    expect(room.id).toBe('room-1');
    expect(room.floor).toBe(0);
    expect(room.type).toBe('living');
    expect(room.connectedRooms).toContain('room-2');
    expect(room.isLit).toBe(true);
  });
});

describe('GAME-BUILDINGS — Furniture', () => {
  it('should have position (Vector3), rotation, scale, and interaction flags', () => {
    const furniture: Furniture = {
      id: 'chair-1',
      type: 'chair',
      position: { x: 1, y: 0, z: 2 },
      rotation: 0,
      scale: 1,
      interactable: true,
      occupied: false,
    };
    expect(furniture.id).toBe('chair-1');
    expect(furniture.interactable).toBe(true);
    expect(furniture.occupied).toBe(false);
  });
});

describe('GAME-BUILDINGS — InteractiveObject', () => {
  it('should have playerCanInteract callback', () => {
    const obj: InteractiveObject = {
      id: 'switch-1',
      type: 'switch',
      position: { x: 0, y: 0, z: 0 },
      interactable: true,
      locked: false,
      playerCanInteract: () => true,
      description: 'A light switch',
    };
    expect(obj.playerCanInteract('player-1')).toBe(true);
    expect(obj.description).toBe('A light switch');
  });

  it('should allow locked objects', () => {
    const obj: InteractiveObject = {
      id: 'safe-1', type: 'safe', position: { x: 0, y: 0, z: 0 },
      interactable: true, locked: true,
      playerCanInteract: () => false,
    };
    expect(obj.locked).toBe(true);
    expect(obj.playerCanInteract('player-1')).toBe(false);
  });
});

describe('GAME-BUILDINGS — PointLight', () => {
  it('should have position, color, intensity, and range', () => {
    const light: PointLight = {
      id: 'light-1',
      position: { x: 0, y: 2, z: 0 },
      color: { r: 1, g: 1, b: 1 },
      intensity: 1.0,
      range: 10,
      enabled: true,
    };
    expect(light.color.r).toBe(1);
    expect(light.color.g).toBe(1);
    expect(light.color.b).toBe(1);
    expect(light.intensity).toBe(1.0);
    expect(light.range).toBe(10);
  });
});

describe('GAME-BUILDINGS — SpawnedNpc', () => {
  it('should have position, role, and alive status', () => {
    const npc: SpawnedNpc = {
      id: 'npc-1',
      type: 'guard',
      roomId: 'room-1',
      position: { x: 0, y: 0, z: 0 },
      role: 'security',
      active: true,
    };
    expect(npc.role).toBe('security');
    expect(npc.active).toBe(true);
  });
});

describe('GAME-BUILDINGS — Staircase', () => {
  it('should have floor range, position, and steps config', () => {
    const stair: Staircase = {
      id: 'stairs-1',
      buildingId: 'b1',
      fromFloor: 0,
      toFloor: 1,
      position: { x: 5, y: 0, z: 5 },
      width: 2,
      steps: 20,
      stepHeight: 0.2,
      stepDepth: 0.3,
      turn: 'none',
      active: true,
      direction: 'up',
    };
    expect(stair.fromFloor).toBe(0);
    expect(stair.toFloor).toBe(1);
    expect(stair.steps).toBe(20);
    expect(stair.turn).toBe('none');
    expect(stair.direction).toBe('up');
  });

  it('should allow quarter and half turns', () => {
    const qTurn: Staircase = {
      id: 'q1', buildingId: 'b1', fromFloor: 0, toFloor: 1,
      position: { x: 0, y: 0, z: 0 }, width: 2, steps: 10,
      stepHeight: 0.2, stepDepth: 0.3, turn: 'quarter',
      active: true, direction: 'up',
    };
    expect(qTurn.turn).toBe('quarter');

    const halfTurn: Staircase = {
      id: 'h1', buildingId: 'b1', fromFloor: 0, toFloor: 1,
      position: { x: 0, y: 0, z: 0 }, width: 2, steps: 10,
      stepHeight: 0.2, stepDepth: 0.3, turn: 'half',
      active: true, direction: 'up',
    };
    expect(halfTurn.turn).toBe('half');
  });

  it('should support down direction', () => {
    const down: Staircase = {
      id: 'd1', buildingId: 'b1', fromFloor: 1, toFloor: 0,
      position: { x: 0, y: 0, z: 0 }, width: 2, steps: 10,
      stepHeight: 0.2, stepDepth: 0.3, turn: 'none',
      active: true, direction: 'down',
    };
    expect(down.direction).toBe('down');
  });
});

describe('GAME-BUILDINGS — Elevator', () => {
  it('should have position, floors, and occupancy', () => {
    const elevator: Elevator = {
      id: 'elevator-1',
      buildingId: 'b1',
      position: { x: 5, y: 0, z: 5 },
      currentFloor: 0,
      targetFloor: 2,
      moving: false,
      doorsOpen: false,
      capacity: 10,
      currentOccupancy: 0,
      floors: [0, 1, 2, 3],
      speed: 0.5,
      active: true,
    };
    expect(elevator.capacity).toBe(10);
    expect(elevator.currentOccupancy).toBe(0);
    expect(elevator.floors).toEqual([0, 1, 2, 3]);
    expect(elevator.moving).toBe(false);
  });

  it('should update currentOccupancy', () => {
    const elevator: Elevator = {
      id: 'e1', buildingId: 'b1', position: { x: 0, y: 0, z: 0 },
      currentFloor: 0, targetFloor: 1, moving: false, doorsOpen: false,
      capacity: 5, currentOccupancy: 0, floors: [0, 1], speed: 0.5, active: true,
    };
    elevator.currentOccupancy = 3;
    expect(elevator.currentOccupancy).toBe(3);
    elevator.moving = true;
    expect(elevator.moving).toBe(true);
  });
});
