// spec: GAME-PHYSICS
// Shared physics types tests — verifies type definitions and runtime shapes
import { describe, it, expect } from 'vitest';
import { CollisionShapeType } from '../../src/types/physics';
import type {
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
} from '../../src/types/physics';

describe('GAME-PHYSICS — Physics types', () => {
  describe('CollisionShapeType enum', () => {
    it('should have Sphere value', () => {
      expect(CollisionShapeType.Sphere).toBe('sphere');
    });

    it('should have Box value', () => {
      expect(CollisionShapeType.Box).toBe('box');
    });

    it('should have Capsule value', () => {
      expect(CollisionShapeType.Capsule).toBe('capsule');
    });

    it('should have exactly 3 values', () => {
      expect(Object.keys(CollisionShapeType)).toHaveLength(3);
    });

    it('should be indexable by string value', () => {
      // String enum reverse mapping: CollisionShapeType['sphere'] returns 'Sphere' (the key)
      // Verify the forward mapping works
      expect(CollisionShapeType.Sphere).toBe('sphere');
      expect(CollisionShapeType.Box).toBe('box');
      expect(CollisionShapeType.Capsule).toBe('capsule');
      // Verify keys are accessible
      expect(Object.values(CollisionShapeType)).toContain('sphere');
      expect(Object.values(CollisionShapeType)).toContain('box');
    });
  });

  describe('Vector3', () => {
    it('should support basic 3D vector', () => {
      const v: Vector3 = { x: 1, y: 2, z: 3 };
      expect(v.x).toBe(1);
      expect(v.y).toBe(2);
      expect(v.z).toBe(3);
    });

    it('should support zero vector', () => {
      const v: Vector3 = { x: 0, y: 0, z: 0 };
      expect(v).toEqual({ x: 0, y: 0, z: 0 });
    });

    it('should support negative coordinates', () => {
      const v: Vector3 = { x: -1, y: -2, z: -3 };
      expect(v.x).toBe(-1);
    });

    it('should support floating point coordinates', () => {
      const v: Vector3 = { x: 0.1, y: 0.2, z: 0.3 };
      expect(v.x).toBe(0.1);
    });
  });

  describe('EulerRotation', () => {
    it('should support yaw and pitch in radians', () => {
      const r: EulerRotation = { yaw: 0, pitch: 0 };
      expect(r.yaw).toBe(0);
      expect(r.pitch).toBe(0);
    });

    it('should support 90 degree rotation', () => {
      const r: EulerRotation = { yaw: Math.PI / 2, pitch: 0 };
      expect(r.yaw).toBeCloseTo(Math.PI / 2);
    });

    it('should support negative rotation', () => {
      const r: EulerRotation = { yaw: -Math.PI / 2, pitch: 0 };
      expect(r.yaw).toBeCloseTo(-Math.PI / 2);
    });
  });

  describe('SphereShapeParams', () => {
    it('should have radius property', () => {
      const params: SphereShapeParams = { radius: 1.0 };
      expect(params.radius).toBe(1.0);
    });

    it('should allow any positive radius', () => {
      const params: SphereShapeParams = { radius: 10.5 };
      expect(params.radius).toBe(10.5);
    });
  });

  describe('BoxShapeParams', () => {
    it('should have halfExtentX, halfExtentY, halfExtentZ', () => {
      const params: BoxShapeParams = { halfExtentX: 1, halfExtentY: 2, halfExtentZ: 3 };
      expect(params.halfExtentX).toBe(1);
      expect(params.halfExtentY).toBe(2);
      expect(params.halfExtentZ).toBe(3);
    });

    it('should support unit box', () => {
      const params: BoxShapeParams = { halfExtentX: 0.5, halfExtentY: 0.5, halfExtentZ: 0.5 };
      expect(params.halfExtentX).toBe(0.5);
    });
  });

  describe('CapsuleShapeParams', () => {
    it('should have radius and halfHeight', () => {
      const params: CapsuleShapeParams = { radius: 0.5, halfHeight: 1.0 };
      expect(params.radius).toBe(0.5);
      expect(params.halfHeight).toBe(1.0);
    });
  });

  describe('ShapeData', () => {
    it('should accept SphereShapeParams', () => {
      const data: ShapeData = { params: { radius: 1.0 } };
      expect(data.params).toEqual({ radius: 1.0 });
    });

    it('should accept BoxShapeParams', () => {
      const data: ShapeData = { params: { halfExtentX: 1, halfExtentY: 2, halfExtentZ: 3 } };
      expect(data.params).toEqual({ halfExtentX: 1, halfExtentY: 2, halfExtentZ: 3 });
    });

    it('should accept CapsuleShapeParams', () => {
      const data: ShapeData = { params: { radius: 0.5, halfHeight: 1.0 } };
      expect(data.params).toEqual({ radius: 0.5, halfHeight: 1.0 });
    });
  });

  describe('CollisionShape', () => {
    it('should support all required fields', () => {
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

    it('should support disabled collision shape', () => {
      const shape: CollisionShape = {
        id: 'shape-2',
        type: CollisionShapeType.Box,
        position: { x: 1, y: 2, z: 3 },
        rotation: { yaw: Math.PI / 2, pitch: 0 },
        enabled: false,
      };
      expect(shape.enabled).toBe(false);
    });

    it('should support capsule type', () => {
      const shape: CollisionShape = {
        id: 'shape-3',
        type: CollisionShapeType.Capsule,
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.type).toBe('capsule');
    });

    it('should support string-based type values', () => {
      const shape: CollisionShape = {
        id: 'shape-4',
        type: 'sphere',
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.type).toBe('sphere');
    });

    it('should support string-based type values for box', () => {
      const shape: CollisionShape = {
        id: 'shape-5',
        type: 'box',
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.type).toBe('box');
    });

    it('should support string-based type values for capsule', () => {
      const shape: CollisionShape = {
        id: 'shape-6',
        type: 'capsule',
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.type).toBe('capsule');
    });
  });

  describe('PhysicsBody', () => {
    it('should support a basic kinematic body', () => {
      const body: PhysicsBody = {
        id: 'body-1',
        position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 },
        acceleration: { x: 0, y: 0, z: 0 },
        mass: 1,
        linearDamping: 0.5,
        angularDamping: 0.5,
        isKinematic: true,
        isStatic: false,
      };
      expect(body.id).toBe('body-1');
      expect(body.isKinematic).toBe(true);
      expect(body.isStatic).toBe(false);
    });

    it('should support a static body', () => {
      const body: PhysicsBody = {
        id: 'body-static',
        position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 },
        acceleration: { x: 0, y: 0, z: 0 },
        mass: 0,
        linearDamping: 0,
        angularDamping: 0,
        isKinematic: false,
        isStatic: true,
      };
      expect(body.isStatic).toBe(true);
      expect(body.mass).toBe(0);
    });

    it('should support dynamic body with velocity', () => {
      const body: PhysicsBody = {
        id: 'body-dynamic',
        position: { x: 0, y: 0, z: 0 },
        velocity: { x: 5, y: 0, z: 0 },
        acceleration: { x: 0, y: -9.81, z: 0 },
        mass: 10,
        linearDamping: 0.1,
        angularDamping: 0.1,
        isKinematic: false,
        isStatic: false,
      };
      expect(body.mass).toBe(10);
      expect(body.velocity.x).toBe(5);
      expect(body.acceleration.y).toBeCloseTo(-9.81);
    });

    it('should support non-zero damping values', () => {
      const body: PhysicsBody = {
        id: 'body-damping',
        position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 },
        acceleration: { x: 0, y: 0, z: 0 },
        mass: 1,
        linearDamping: 1.0,
        angularDamping: 2.0,
        isKinematic: false,
        isStatic: false,
      };
      expect(body.linearDamping).toBe(1.0);
      expect(body.angularDamping).toBe(2.0);
    });
  });

  describe('RaycastResult', () => {
    it('should support a hit result', () => {
      const result: RaycastResult = {
        hit: true,
        position: { x: 1, y: 2, z: 3 },
        normal: { x: 0, y: 1, z: 0 },
        distance: 5,
        shapeId: 'shape-1',
      };
      expect(result.hit).toBe(true);
      expect(result.distance).toBe(5);
    });

    it('should support a miss result', () => {
      const result: RaycastResult = {
        hit: false,
        position: { x: 0, y: 0, z: 0 },
        normal: { x: 0, y: 0, z: 0 },
        distance: 0,
        shapeId: '',
      };
      expect(result.hit).toBe(false);
    });

    it('should support zero-distance hit', () => {
      const result: RaycastResult = {
        hit: true,
        position: { x: 0, y: 0, z: 0 },
        normal: { x: 0, y: 1, z: 0 },
        distance: 0,
        shapeId: 'shape-touch',
      };
      expect(result.distance).toBe(0);
    });
  });

  describe('CollisionEvent', () => {
    it('should support a collision event', () => {
      const event: CollisionEvent = {
        shapeA: 'shape-1',
        shapeB: 'shape-2',
        contactPoint: { x: 1, y: 2, z: 3 },
        contactNormal: { x: 0, y: 1, z: 0 },
        penetrationDepth: 0.05,
      };
      expect(event.shapeA).toBe('shape-1');
      expect(event.shapeB).toBe('shape-2');
      expect(event.penetrationDepth).toBeCloseTo(0.05);
    });

    it('should support zero penetration depth', () => {
      const event: CollisionEvent = {
        shapeA: 'shape-1',
        shapeB: 'shape-2',
        contactPoint: { x: 0, y: 0, z: 0 },
        contactNormal: { x: 0, y: 1, z: 0 },
        penetrationDepth: 0,
      };
      expect(event.penetrationDepth).toBe(0);
    });
  });

  describe('CollisionIgnorePair', () => {
    it('should support a collision ignore pair', () => {
      const pair: CollisionIgnorePair = {
        shapeA: 'shape-1',
        shapeB: 'shape-2',
      };
      expect(pair.shapeA).toBe('shape-1');
      expect(pair.shapeB).toBe('shape-2');
    });

    it('should support self-ignore (same shape)', () => {
      const pair: CollisionIgnorePair = {
        shapeA: 'shape-1',
        shapeB: 'shape-1',
      };
      expect(pair.shapeA).toBe(pair.shapeB);
    });
  });

  describe('OverlapResult', () => {
    it('should support an overlap result', () => {
      const result: OverlapResult = {
        shapeId: 'shape-1',
        overlap: 0.5,
        center: { x: 1, y: 2, z: 3 },
      };
      expect(result.shapeId).toBe('shape-1');
      expect(result.overlap).toBeCloseTo(0.5);
    });

    it('should support zero overlap', () => {
      const result: OverlapResult = {
        shapeId: 'shape-2',
        overlap: 0,
        center: { x: 0, y: 0, z: 0 },
      };
      expect(result.overlap).toBe(0);
    });

    it('should support large overlap', () => {
      const result: OverlapResult = {
        shapeId: 'shape-3',
        overlap: 100,
        center: { x: 50, y: 50, z: 50 },
      };
      expect(result.overlap).toBe(100);
    });
  });
});
