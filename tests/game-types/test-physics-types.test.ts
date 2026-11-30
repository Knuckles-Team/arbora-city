// spec: GAME-PHYSICS
import { describe, it, expect } from 'vitest';
import {
  CollisionShapeType,
  CollisionShape,
  SphereShapeParams,
  BoxShapeParams,
  CapsuleShapeParams,
  ShapeData,
  Vector3,
  EulerRotation,
  PhysicsBody,
  RaycastResult,
  CollisionEvent,
  CollisionIgnorePair,
  OverlapResult,
} from '../../src/types/physics.ts';

describe('GAME-PHYSICS — CollisionShapeType enum', () => {
  it('should have Sphere, Box, and Capsule members', () => {
    expect(CollisionShapeType.Sphere).toBe('sphere');
    expect(CollisionShapeType.Box).toBe('box');
    expect(CollisionShapeType.Capsule).toBe('capsule');
  });
});

describe('GAME-PHYSICS — Vector3', () => {
  it('should have x, y, z as numbers', () => {
    const v: Vector3 = { x: 1, y: 2, z: 3 };
    expect(typeof v.x).toBe('number');
    expect(typeof v.y).toBe('number');
    expect(typeof v.z).toBe('number');
  });
});

describe('GAME-PHYSICS — EulerRotation', () => {
  it('should have yaw and pitch', () => {
    const rot: EulerRotation = { yaw: 0.5, pitch: 0.3 };
    expect(rot.yaw).toBe(0.5);
    expect(rot.pitch).toBe(0.3);
  });
});

describe('GAME-PHYSICS — SphereShapeParams', () => {
  it('should have radius', () => {
    const params: SphereShapeParams = { radius: 1.5 };
    expect(params.radius).toBe(1.5);
  });
});

describe('GAME-PHYSICS — BoxShapeParams', () => {
  it('should have halfExtentX, halfExtentY, halfExtentZ', () => {
    const params: BoxShapeParams = { halfExtentX: 1, halfExtentY: 2, halfExtentZ: 0.5 };
    expect(params.halfExtentX).toBe(1);
    expect(params.halfExtentY).toBe(2);
    expect(params.halfExtentZ).toBe(0.5);
  });
});

describe('GAME-PHYSICS — CapsuleShapeParams', () => {
  it('should have radius and halfHeight', () => {
    const params: CapsuleShapeParams = { radius: 0.5, halfHeight: 1.0 };
    expect(params.radius).toBe(0.5);
    expect(params.halfHeight).toBe(1.0);
  });
});

describe('GAME-PHYSICS — ShapeData', () => {
  it('should hold SphereShapeParams', () => {
    const data: ShapeData = { params: { radius: 1.0 } } as ShapeData;
    const isSphere = 'radius' in data.params;
    expect(isSphere).toBe(true);
  });

  it('should hold BoxShapeParams', () => {
    const data: ShapeData = { params: { halfExtentX: 1, halfExtentY: 1, halfExtentZ: 1 } } as ShapeData;
    const isBox = 'halfExtentX' in data.params && 'halfExtentY' in data.params;
    expect(isBox).toBe(true);
  });

  it('should hold CapsuleShapeParams', () => {
    const data: ShapeData = { params: { radius: 0.5, halfHeight: 1.0 } } as ShapeData;
    const isCapsule = 'radius' in data.params && 'halfHeight' in data.params;
    expect(isCapsule).toBe(true);
  });
});

describe('GAME-PHYSICS — CollisionShape', () => {
  it('should have id, type, position, rotation, and enabled', () => {
    const shape: CollisionShape = {
      id: 'shape-1',
      type: CollisionShapeType.Sphere,
      position: { x: 0, y: 0, z: 0 },
      rotation: { yaw: 0, pitch: 0 },
      enabled: true,
    };
    expect(shape.id).toBe('shape-1');
    expect(shape.type).toBe('sphere');
    expect(shape.enabled).toBe(true);
  });

  it('should support box type', () => {
    const shape: CollisionShape = {
      id: 'shape-box',
      type: CollisionShapeType.Box,
      position: { x: 1, y: 2, z: 3 },
      rotation: { yaw: 0.1, pitch: 0.2 },
      enabled: false,
    };
    expect(shape.type).toBe('box');
    expect(shape.enabled).toBe(false);
  });
});

describe('GAME-PHYSICS — PhysicsBody', () => {
  it('should have all required physics properties', () => {
    const body: PhysicsBody = {
      id: 'body-1',
      position: { x: 0, y: 0, z: 0 },
      velocity: { x: 1, y: 0, z: 0 },
      acceleration: { x: 0, y: -9.81, z: 0 },
      mass: 1.0,
      linearDamping: 0.1,
      angularDamping: 0.05,
      isKinematic: false,
      isStatic: false,
    };
    expect(body.id).toBe('body-1');
    expect(body.mass).toBe(1.0);
    expect(body.isKinematic).toBe(false);
    expect(body.isStatic).toBe(false);
  });

  it('should support kinematic body', () => {
    const body: PhysicsBody = {
      id: 'kinematic', position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 },
      mass: 0, linearDamping: 0, angularDamping: 0, isKinematic: true, isStatic: false,
    };
    expect(body.isKinematic).toBe(true);
  });

  it('should support static body', () => {
    const body: PhysicsBody = {
      id: 'static', position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 },
      mass: 0, linearDamping: 0, angularDamping: 0, isKinematic: false, isStatic: true,
    };
    expect(body.isStatic).toBe(true);
  });
});

describe('GAME-PHYSICS — RaycastResult', () => {
  it('should have hit, position, normal, distance, and shapeId', () => {
    const result: RaycastResult = {
      hit: true,
      position: { x: 5, y: 0, z: 3 },
      normal: { x: 0, y: 1, z: 0 },
      distance: 5.39,
      shapeId: 'shape-1',
    };
    expect(result.hit).toBe(true);
    expect(result.distance).toBe(5.39);
    expect(result.shapeId).toBe('shape-1');
  });

  it('should support missed raycast', () => {
    const result: RaycastResult = {
      hit: false, position: { x: 0, y: 0, z: 0 },
      normal: { x: 0, y: 0, z: 0 }, distance: 0, shapeId: '',
    };
    expect(result.hit).toBe(false);
  });
});

describe('GAME-PHYSICS — CollisionEvent', () => {
  it('should have shapeA, shapeB, contactPoint, contactNormal, and penetrationDepth', () => {
    const event: CollisionEvent = {
      shapeA: 'shape-1',
      shapeB: 'shape-2',
      contactPoint: { x: 1, y: 2, z: 3 },
      contactNormal: { x: 0, y: 1, z: 0 },
      penetrationDepth: 0.1,
    };
    expect(event.shapeA).toBe('shape-1');
    expect(event.penetrationDepth).toBe(0.1);
  });
});

describe('GAME-PHYSICS — CollisionIgnorePair', () => {
  it('should have shapeA and shapeB', () => {
    const pair: CollisionIgnorePair = { shapeA: 's1', shapeB: 's2' };
    expect(pair.shapeA).toBe('s1');
    expect(pair.shapeB).toBe('s2');
  });
});

describe('GAME-PHYSICS — OverlapResult', () => {
  it('should have shapeId, overlap, and center', () => {
    const result: OverlapResult = {
      shapeId: 's1',
      overlap: 0.5,
      center: { x: 0, y: 0, z: 0 },
    };
    expect(result.shapeId).toBe('s1');
    expect(result.overlap).toBe(0.5);
  });
});
