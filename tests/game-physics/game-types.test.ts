// spec: GAME-PHYSICS-COLLISIONS-R001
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
} from '../../src/types/physics';

describe('GAME-PHYSICS-COLLISIONS-R001 — Shared physics types', () => {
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
  });

  describe('Vector3', () => {
    it('should support zero vector', () => {
      const v: Vector3 = { x: 0, y: 0, z: 0 };
      expect(v.x).toBe(0);
      expect(v.y).toBe(0);
      expect(v.z).toBe(0);
    });

    it('should support arbitrary 3D coordinates', () => {
      const v: Vector3 = { x: 1.5, y: -2.3, z: 0.7 };
      expect(v.x).toBe(1.5);
      expect(v.y).toBe(-2.3);
      expect(v.z).toBe(0.7);
    });
  });

  describe('EulerRotation', () => {
    it('should support zero rotation', () => {
      const r: EulerRotation = { yaw: 0, pitch: 0 };
      expect(r.yaw).toBe(0);
      expect(r.pitch).toBe(0);
    });

    it('should support arbitrary Euler angles', () => {
      const r: EulerRotation = { yaw: Math.PI / 2, pitch: Math.PI };
      expect(r.yaw).toBeCloseTo(Math.PI / 2, 5);
      expect(r.pitch).toBeCloseTo(Math.PI, 5);
    });
  });

  describe('SphereShapeParams', () => {
    it('should support positive radius', () => {
      const params: SphereShapeParams = { radius: 1.0 };
      expect(params.radius).toBe(1.0);
    });

    it('should support small radius', () => {
      const params: SphereShapeParams = { radius: 0.01 };
      expect(params.radius).toBe(0.01);
    });
  });

  describe('BoxShapeParams', () => {
    it('should support box parameters', () => {
      const params: BoxShapeParams = {
        halfExtentX: 1,
        halfExtentY: 2,
        halfExtentZ: 3,
      };
      expect(params.halfExtentX).toBe(1);
      expect(params.halfExtentY).toBe(2);
      expect(params.halfExtentZ).toBe(3);
    });

    it('should support equal half extents (cube)', () => {
      const size = 0.5;
      const params: BoxShapeParams = {
        halfExtentX: size,
        halfExtentY: size,
        halfExtentZ: size,
      };
      expect(params.halfExtentX).toBe(size);
      expect(params.halfExtentY).toBe(size);
      expect(params.halfExtentZ).toBe(size);
    });
  });

  describe('CapsuleShapeParams', () => {
    it('should support capsule parameters', () => {
      const params: CapsuleShapeParams = { radius: 0.5, halfHeight: 1.0 };
      expect(params.radius).toBe(0.5);
      expect(params.halfHeight).toBe(1.0);
    });
  });

  describe('ShapeData', () => {
    it('should accept SphereShapeParams', () => {
      const data: ShapeData = {
        params: { radius: 1.0 },
      };
      expect(data.params).toHaveProperty('radius', 1.0);
    });

    it('should accept BoxShapeParams', () => {
      const data: ShapeData = {
        params: { halfExtentX: 1, halfExtentY: 1, halfExtentZ: 1 },
      };
      const box = data.params as BoxShapeParams;
      expect(box.halfExtentX).toBe(1);
    });

    it('should accept CapsuleShapeParams', () => {
      const data: ShapeData = {
        params: { radius: 0.5, halfHeight: 1.0 },
      };
      const capsule = data.params as CapsuleShapeParams;
      expect(capsule.radius).toBe(0.5);
      expect(capsule.halfHeight).toBe(1.0);
    });
  });

  describe('CollisionShape', () => {
    it('should support a sphere collision shape', () => {
      const shape: CollisionShape = {
        id: 'sphere_1',
        type: CollisionShapeType.Sphere,
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.id).toBe('sphere_1');
      expect(shape.type).toBe(CollisionShapeType.Sphere);
      expect(shape.enabled).toBe(true);
    });

    it('should support a disabled collision shape', () => {
      const shape: CollisionShape = {
        id: 'box_1',
        type: CollisionShapeType.Box,
        position: { x: 10, y: 20, z: 30 },
        rotation: { yaw: Math.PI, pitch: 0 },
        enabled: false,
      };
      expect(shape.enabled).toBe(false);
    });

    it('should support any string id', () => {
      const shape: CollisionShape = {
        id: 'unique-shape-id-123',
        type: CollisionShapeType.Capsule,
        position: { x: 0, y: 0, z: 0 },
        rotation: { yaw: 0, pitch: 0 },
        enabled: true,
      };
      expect(shape.id).toBe('unique-shape-id-123');
    });
  });

  describe('PhysicsBody', () => {
    it('should support a static body', () => {
      const body: PhysicsBody = {
        id: 'static_wall',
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

    it('should support a dynamic body', () => {
      const body: PhysicsBody = {
        id: 'dynamic_ball',
        position: { x: 5, y: 10, z: 0 },
        velocity: { x: 1, y: 0, z: 0 },
        acceleration: { x: 0, y: -9.81, z: 0 },
        mass: 2,
        linearDamping: 0.1,
        angularDamping: 0.05,
        isKinematic: false,
        isStatic: false,
      };
      expect(body.id).toBe('dynamic_ball');
      expect(body.mass).toBe(2);
      expect(body.isStatic).toBe(false);
      expect(body.isKinematic).toBe(false);
    });

    it('should support a kinematic body', () => {
      const body: PhysicsBody = {
        id: 'kinematic_platform',
        position: { x: 0, y: 5, z: 0 },
        velocity: { x: 0.5, y: 0, z: 0 },
        acceleration: { x: 0, y: 0, z: 0 },
        mass: 1,
        linearDamping: 0,
        angularDamping: 0,
        isKinematic: true,
        isStatic: false,
      };
      expect(body.isKinematic).toBe(true);
    });
  });

  describe('RaycastResult', () => {
    it('should represent a hit result', () => {
      const result: RaycastResult = {
        hit: true,
        position: { x: 3, y: 2, z: 1 },
        normal: { x: 0, y: 1, z: 0 },
        distance: 4.12,
        shapeId: 'ground_1',
      };
      expect(result.hit).toBe(true);
      expect(result.shapeId).toBe('ground_1');
      expect(result.distance).toBeGreaterThan(0);
    });

    it('should represent a miss result', () => {
      const result: RaycastResult = {
        hit: false,
        position: { x: 0, y: 0, z: 0 },
        normal: { x: 0, y: 0, z: 0 },
        distance: 100,
        shapeId: '',
      };
      expect(result.hit).toBe(false);
      expect(result.distance).toBe(100);
    });
  });

  describe('CollisionEvent', () => {
    it('should contain full collision contact data', () => {
      const event: CollisionEvent = {
        shapeA: 'ball_1',
        shapeB: 'ground_1',
        contactPoint: { x: 0, y: 0, z: 0 },
        contactNormal: { x: 0, y: 1, z: 0 },
        penetrationDepth: 0.05,
      };
      expect(event.shapeA).toBe('ball_1');
      expect(event.shapeB).toBe('ground_1');
      expect(event.penetrationDepth).toBe(0.05);
    });
  });

  describe('CollisionIgnorePair', () => {
    it('should define a pair to ignore collisions between', () => {
      const pair: CollisionIgnorePair = {
        shapeA: 'player_body',
        shapeB: 'player_clothing',
      };
      expect(pair.shapeA).toBe('player_body');
      expect(pair.shapeB).toBe('player_clothing');
    });

    it('should allow shapeA < shapeB ordering', () => {
      const pair: CollisionIgnorePair = {
        shapeA: 'a',
        shapeB: 'b',
      };
      expect(pair.shapeA).toBe('a');
      expect(pair.shapeB).toBe('b');
    });
  });

  describe('OverlapResult', () => {
    it('should report overlap data', () => {
      const result: OverlapResult = {
        shapeId: 'sphere_1',
        overlap: 2.5,
        center: { x: 1, y: 2, z: 3 },
      };
      expect(result.shapeId).toBe('sphere_1');
      expect(result.overlap).toBe(2.5);
      expect(result.center.x).toBe(1);
      expect(result.center.y).toBe(2);
      expect(result.center.z).toBe(3);
    });
  });
});
