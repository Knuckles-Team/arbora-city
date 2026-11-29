// GAME-PHYSICS-SPRING-R001 — Spring creation between two points
// spec: GAME-PHYSICS-SPRING-R001

export interface SpringConnection {
  pointA: { x: number; y: number; z: number };
  pointB: { x: number; y: number; z: number };
  restLength: number;
}

export interface SpringState {
  id: string;
  pointA: { x: number; y: number; z: number };
  pointB: { x: number; y: number; z: number };
  restLength: number;
  stiffness: number;
  damping: number;
  force: { x: number; y: number; z: number };
  active: boolean;
}

/**
 * Create a new spring between two points with a rest length.
 * Rest length is calculated as the current distance between points.
 */
export function createSpring(
  pointA: { x: number; y: number; z: number },
  pointB: { x: number; y: number; z: number },
): SpringState {
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;
  const dz = pointB.z - pointA.z;
  const restLength = Math.sqrt(dx * dx + dy * dy + dz * dz);

  return {
    id: `spring_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    pointA: { ...pointA },
    pointB: { ...pointB },
    restLength,
    stiffness: 100,
    damping: 10,
    force: { x: 0, y: 0, z: 0 },
    active: true,
  };
}

/**
 * Create a spring with a custom rest length.
 */
export function createSpringWithRestLength(
  pointA: { x: number; y: number; z: number },
  pointB: { x: number; y: number; z: number },
  restLength: number,
): SpringState {
  return {
    id: `spring_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    pointA: { ...pointA },
    pointB: { ...pointB },
    restLength: Math.max(restLength, 0.001),
    stiffness: 100,
    damping: 10,
    force: { x: 0, y: 0, z: 0 },
    active: true,
  };
}
