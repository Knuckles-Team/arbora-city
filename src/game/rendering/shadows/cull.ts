// GAME-RENDERING-SHADOWS-R007 — Shadow culling
// spec: GAME-RENDERING-SHADOWS-R007

/** Frustum plane. */
export interface FrustumPlane {
  /** Plane normal (normalized). */
  normal: { x: number; y: number; z: number };
  /** Distance from origin along normal. */
  distance: number;
}

/** Camera frustum. */
export interface Frustum {
  planes: FrustumPlane[];
  /** Near plane distance. */
  near: number;
  /** Far plane distance. */
  far: number;
  /** Camera position. */
  position: { x: number; y: number; z: number };
}

/** View frustum bounds. */
export interface AABB {
  minX: number; maxX: number;
  minY: number; maxY: number;
  minZ: number; maxZ: number;
}

/** Culling result. */
export interface CullResult {
  /** Object ID. */
  id: string;
  /** Whether the object is visible (not culled). */
  visible: boolean;
  /** Distance from camera (infinite if culled). */
  distance: number;
}

/** Culling configuration. */
export interface ShadowCullConfig {
  /** Enable frustum culling. */
  frustumCulling: boolean;
  /** Enable distance culling. */
  distanceCulling: boolean;
  /** Maximum shadow cast distance. */
  maxDistance: number;
}

const DEFAULT_CULL_CONFIG: ShadowCullConfig = {
  frustumCulling: true,
  distanceCulling: true,
  maxDistance: 200,
};

const _cullConfig: ShadowCullConfig = { ...DEFAULT_CULL_CONFIG };

/**
 * Check if an axis-aligned bounding box is inside the view frustum.
 * @param aabb - Axis-aligned bounding box.
 * @param frustum - View frustum.
 * @returns True if the AABB is at least partially inside the frustum.
 */
export function isAABBInViewFrustum(
  aabb: AABB,
  frustum: Frustum,
): boolean {
  if (!_cullConfig.frustumCulling) return true;

  for (const plane of frustum.planes) {
    // Check the negative corner of the AABB against the plane
    const cornerX = plane.normal.x < 0 ? aabb.minX : aabb.maxX;
    const cornerY = plane.normal.y < 0 ? aabb.minY : aabb.maxY;
    const cornerZ = plane.normal.z < 0 ? aabb.minZ : aabb.maxZ;

    const dist =
      plane.normal.x * cornerX +
      plane.normal.y * cornerY +
      plane.normal.z * cornerZ +
      plane.distance;

    if (dist < 0) return false;
  }

  return true;
}

/**
 * Check if an object is within the culling distance.
 * @param position - Object world position.
 * @param cameraPos - Camera world position.
 * @returns True if within max distance.
 */
export function isWithinCullDistance(
  position: { x: number; y: number; z: number },
  cameraPos: { x: number; y: number; z: number },
): boolean {
  if (!_cullConfig.distanceCulling) return true;

  const dx = position.x - cameraPos.x;
  const dy = position.y - cameraPos.y;
  const dz = position.z - cameraPos.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  return distance <= _cullConfig.maxDistance;
}

/**
 * Cull a shadow caster from rendering.
 * @param id - Object identifier.
 * @param position - Object world position.
 * @param bounds - Object bounding box.
 * @param cameraPos - Camera position.
 * @param frustum - Camera frustum.
 * @returns Culling result.
 */
export function cullShadow(
  id: string,
  position: { x: number; y: number; z: number },
  bounds: AABB,
  cameraPos: { x: number; y: number; z: number },
  frustum: Frustum,
): CullResult {
  const dx = position.x - cameraPos.x;
  const dy = position.y - cameraPos.y;
  const dz = position.z - cameraPos.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  const inFrustum = isAABBInViewFrustum(bounds, frustum);
  const inDistance = isWithinCullDistance(position, cameraPos);

  return {
    id,
    visible: inFrustum && inDistance,
    distance,
  };
}

/**
 * Cull an array of shadow objects.
 * @param objects - Array of { id, position, bounds }.
 * @param cameraPos - Camera position.
 * @param frustum - Camera frustum.
 * @returns Array of cull results.
 */
export function cullAllShadows(
  objects: Array<{ id: string; position: { x: number; y: number; z: number }; bounds: AABB }>,
  cameraPos: { x: number; y: number; z: number },
  frustum: Frustum,
): CullResult[] {
  return objects.map((obj) =>
    cullShadow(obj.id, obj.position, obj.bounds, cameraPos, frustum),
  );
}

/**
 * Set the maximum shadow cast distance.
 * @param distance - Distance in world units.
 */
export function setCullMaxDistance(distance: number): void {
  _cullConfig.maxDistance = Math.max(10, distance);
}

/**
 * Get the culling configuration.
 */
export function getCullConfig(): ShadowCullConfig {
  return { ..._cullConfig };
}
