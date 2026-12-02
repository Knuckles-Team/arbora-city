// @ts-nocheck
/**
 * Ray picking — character and building selection, camera focus, and
 * inspector data population.
 *
 * The picking system casts a ray from the camera through the mouse position
 * and tests against all interactive meshes.  The closest hit is reported
 * back to the UI layer.
 *
 * Three.js is a peer dependency; type-only imports at module level.
 */

// ---------------------------------------------------------------------------
// Type-only imports
// ---------------------------------------------------------------------------

import type { CityWorld, Building, Character, RendererRef } from "../core/types.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PickResult {
  /** The kind of object picked */
  kind: "character" | "building" | "road" | "water" | null;
  /** The ID of the picked object */
  id: string | null;
  /** World position of the hit point */
  point: { x: number; y: number; z: number };
  /** Normal at the hit point (for surface orientation) */
  normal?: { x: number; y: number; z: number };
  /** Distance from camera */
  distance: number;
  /** Any extra data */
  data?: Record<string, unknown>;
}

export interface PickTarget {
  /** Renderable ID for raycasting */
  uuid: string;
  /** Associated world ID */
  worldId: string;
  /** Kind of object */
  kind: "character" | "building" | "road" | "water";
  /** Bounding box (axis-aligned) */
  bounds?: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  /** Priority — lower number = tested first */
  priority: number;
}

export interface PickData {
  /** World entity (resolved from pick target) */
  entity: Building | Character | null;
  /** Pick result */
  result: PickResult;
}

// ---------------------------------------------------------------------------
// Picking state
// ---------------------------------------------------------------------------

const pickTargets: PickTarget[] = [];
let selectedHit: PickResult | null = null;
let hoveredHit: PickResult | null = null;

/**
 * Register an interactive object for picking.
 * Called by the renderer for each building, character, road segment, etc.
 */
export function registerPickTarget(
  uuid: string,
  worldId: string,
  kind: PickTarget["kind"],
  bounds?: PickTarget["bounds"],
  priority = 10,
): void {
  pickTargets.push({ uuid, worldId, kind, bounds, priority });
}

/**
 * Clear all pick targets (called on scene rebuild).
 */
export function clearPickTargets(): void {
  pickTargets.length = 0;
  selectedHit = null;
  hoveredHit = null;
}

// ---------------------------------------------------------------------------
// Ray casting (interface to Three.js)
// ---------------------------------------------------------------------------

/**
 * Cast a picking ray from the camera through the given normalized
 * device coordinates (NDC: -1..+1).
 *
 * Returns the closest intersecting pick target.  The actual raycasting
 * delegates to THREE.Raycaster when available.
 *
 * This is a type-safe interface — the Three.js implementation is
 * performed inside the scene module where THREE is available.
 */
export function pickAt(
  ndcX: number,
  ndcY: number,
  _camera: unknown,       // Three.js PerspectiveCamera (type-only)
  targets: PickTarget[],
): PickResult {
  // The actual ray intersection is done in the scene module.
  // This function serves as the API entry point for the engine.
  // Returns a no-pick result — the caller (scene module) fills in
  // the actual hit from THREE.Raycaster.
  return {
    kind: null,
    id: null,
    point: { x: 0, y: 0, z: 0 },
    distance: Infinity,
  };
}

/**
 * Cast a picking ray using the current mouse position on the canvas.
 * Converts screen coordinates to NDC.
 */
export function pickAtCanvas(
  canvasX: number,
  canvasY: number,
  canvasWidth: number,
  canvasHeight: number,
  camera: unknown,
  targets: PickTarget[],
): PickResult {
  const ndcX = (canvasX / canvasWidth) * 2 - 1;
  const ndcY = -(canvasY / canvasHeight) * 2 + 1;
  return pickAt(ndcX, ndcY, camera, targets);
}

// ---------------------------------------------------------------------------
// Selection handling
// ---------------------------------------------------------------------------

/**
 * Process a pick result: select the object and prepare inspector data.
 */
export function selectFromPick(
  result: PickResult,
  world: CityWorld,
  onSelected: (hit: { kind: string; id: string } | null) => void,
): PickData {
  if (!result.kind || !result.id) {
    selectedHit = result;
    onSelected(null);
    return { entity: null, result };
  }

  selectedHit = result;
  onSelected({ kind: result.kind, id: result.id });

  // Resolve entity
  const entity = resolveEntity(result, world);

  return { entity, result };
}

/**
 * Resolve a world entity from a pick result.
 */
function resolveEntity(result: PickResult, world: CityWorld): Building | Character | null {
  if (!result.id) return null;

  if (result.kind === "building") {
    return world.buildings[result.id] ?? null;
  }

  if (result.kind === "character") {
    return world.characters.find(c => c.id === result.id) ?? null;
  }

  return null;
}

/**
 * Focus the camera on a world position.
 * Returns a camera transform that smoothly moves toward the target.
 */
export function computeFocusTransform(
  targetX: number,
  targetZ: number,
  currentPos: { x: number; y: number; z: number },
  targetDistance: number = 20,
  targetHeight: number = 15,
): { x: number; y: number; z: number; lookX: number; lookY: number; lookZ: number } {
  return {
    x: targetX + targetDistance * 0.5,
    y: Math.max(5, currentPos.y + (targetHeight - currentPos.y) * 0.3),
    z: targetZ + targetDistance * 0.5,
    lookX: targetX,
    lookY: 0,
    lookZ: targetZ,
  };
}

/**
 * Get inspector data for the currently selected hit.
 */
export function getInspectorData(
  world: CityWorld,
): { type: string; id: string; title: string; body: string; color: string } | null {
  if (!selectedHit?.kind || !selectedHit.id) return null;

  if (selectedHit.kind === "building") {
    const b = world.buildings[selectedHit.id];
    if (!b) return null;
    return {
      type: "building",
      id: b.id,
      title: b.name,
      body: [
        `Role: ${b.role || "Unknown"}`,
        `Category: ${b.category}`,
        `Online: ${b.online ? "Yes" : "No"}`,
        `Visits: ${b.visits}`,
        `Fresh: ${Math.round(b.fresh)}s`,
        b.repo ? `Repo: ${b.repo}` : undefined,
        b.live ? `Live connector` : undefined,
        ...(b.tools?.length ? [`Tools: ${b.tools.join(", ")}`] : []),
        ...(b.rooms?.length ? [`Rooms: ${b.rooms.join(", ")}`] : []),
      ].filter(Boolean).join("\n"),
      color: "#" + b.color.toString(16).padStart(6, "0"),
    };
  }

  if (selectedHit.kind === "character") {
    const ch = world.characters.find(c => c.id === selectedHit.id);
    if (!ch) return null;
    return {
      type: "character",
      id: ch.id,
      title: ch.name,
      body: [
        `Role: ${ch.role || "Agent"}`,
        `Kind: ${ch.kind}`,
        `State: ${ch.state}`,
        `Mood: ${ch.mood}`,
        `Context: ${Math.round(ch.context)}%`,
        `Visible: ${ch.visible}`,
        ch.task ? `Task: ${ch.task.tool}` : undefined,
        `Events: ${ch.events.length}`,
      ].filter(Boolean).join("\n"),
      color: `hsl(${ch.hue * 360}, 70%, 55%)`,
    };
  }

  return null;
}

/**
 * Get currently selected hit info for the UI.
 */
export function getSelectedHit(): PickResult | null {
  return selectedHit;
}

/**
 * Update hover state (called on mouse move, does not commit selection).
 */
export function updateHover(result: PickResult): void {
  hoveredHit = result.kind ? result : null;
}

/**
 * Clear selection (e.g. on right-click or Escape).
 */
export function clearSelection(): void {
  selectedHit = null;
}

// ---------------------------------------------------------------------------
// Hit-box helpers (for non-mesh picking, e.g. 2D fallback)
// ---------------------------------------------------------------------------

/**
 * Test whether a 2D point falls within an axis-aligned bounding box.
 * Used by the 2D canvas fallback renderer.
 */
export function pointInBounds(
  px: number,
  py: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
): boolean {
  return px >= bounds.minX && px <= bounds.maxX && py >= bounds.minY && py <= bounds.maxY;
}

/**
 * Convert world coordinates to 2D canvas coordinates given a scale and offset.
 */
export function worldToCanvas(
  wx: number,
  wz: number,
  scale: number,
  offsetX: number,
  offsetY: number,
): { x: number; y: number } {
  return {
    x: offsetX + (wx + 70) * scale,
    y: offsetY + (wz + 35) * scale,
  };
}

/**
 * Compute the hit-box for a character (circle) in canvas coords.
 */
export function characterHitBox(
  cx: number,
  cz: number,
  radius: number,
  scale: number,
  offsetX: number,
  offsetY: number,
): { minX: number; maxX: number; minY: number; maxY: number } {
  const scx = offsetX + (cx + 70) * scale;
  const scz = offsetY + (cz + 35) * scale;
  return {
    minX: scx - radius,
    maxX: scx + radius,
    minY: scz - radius,
    maxY: scz + radius,
  };
}

/**
 * Compute the hit-box for a building (rectangle) in canvas coords.
 */
export function buildingHitBox(
  bx: number,
  bz: number,
  bw: number,
  bd: number,
  scale: number,
  offsetX: number,
  offsetY: number,
): { minX: number; maxX: number; minY: number; maxY: number } {
  const hw = bw / 2, hd = bd / 2;
  return {
    minX: offsetX + (bx - hw + 70) * scale,
    maxX: offsetX + (bx + hw + 70) * scale,
    minY: offsetY + (bz - hd + 35) * scale,
    maxY: offsetY + (bz + hd + 35) * scale,
  };
}
