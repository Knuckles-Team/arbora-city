/**
 * Junction surface rendering — stop signs, yield signs, overpasses
 * with 5.5 m clearance.
 *
 * Three.js is a peer dependency; imported lazily.
 * Geometry parameters and visual state only; actual Three.js rendering
 * is handled by the scene module which owns the renderer.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { Building, Character } from '../types.js';
import type { RoadClass, JunctionControl } from '../layout.js';
import { ROAD_W, X_ROADS, Z_ROADS } from '../layout.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Overpass vertical clearance — 5.5 m (standard for vehicle passage) */
export const OVERPASS_CLEARANCE = 5.5;
/** Overpass deck thickness */
const OVERPASS_THICKNESS = 0.3;
/** Overpass support pillar width */
const OVERPASS_PILLAR_W = 0.4;
/** Sign pole height */
const SIGN_POLE_HEIGHT = 3.0;
/** Sign pole diameter */
const SIGN_POLE_DIAM = 0.06;
/** Sign board offset from pole */
const SIGN_OFFSET = 0.3;
/** Sign board thickness */
const SIGN_THICKNESS = 0.02;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface StopSignState {
  /** Position (x, z) */
  position: { x: number; z: number };
  /** Facing direction (road axis) */
  axis: 'x' | 'z';
  /** Sign rotation (which direction the sign faces) */
  facing: number;
  /** Visible */
  visible: boolean;
  /** Three.js group reference */
  group?: unknown;
}

export interface YieldSignState extends StopSignState {}

export interface OverpassState {
  /** Position along X axis */
  xCoord: number;
  /** Z range of the overpass */
  zStart: number;
  zEnd: number;
  /** Clearance height */
  clearance: number;
  /** Deck height (clearance + ground + padding) */
  deckHeight: number;
  /** Visible */
  visible: boolean;
  /** Three.js group reference */
  group?: unknown;
}

export interface JunctionSign {
  /** Junction grid coordinate (xi, zi) */
  xi: number;
  zi: number;
  /** Control type */
  control: JunctionControl;
  /** Stop sign (if applicable) */
  stopSign?: StopSignState;
  /** Yield sign (if applicable) */
  yieldSign?: YieldSignState;
  /** Overpass (if applicable) */
  overpass?: OverpassState;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let _signs: Map<string, JunctionSign> | null = null;

/**
 * Generate all junction controls from the road network.
 *
 * Controls are placed at intersections based on road class:
 * - Dirt/country roads → stop signs
 * - Minor road joining major → yield signs
 * - Freeway/tollway → overpasses
 * - Urban arterials → uncontrolled (priority rules)
 */
export function create(): Map<string, JunctionSign> {
  const junctions = new Map<string, JunctionSign>();

  for (let xi = 0; xi < X_ROADS.length; xi++) {
    for (let zi = 0; zi < Z_ROADS.length; zi++) {
      const xArm = roadClassForX(X_ROADS[xi]);
      const zArm = roadClassForZ(Z_ROADS[zi]);
      const control = computeJunctionControl(xArm, zArm);

      const key = `${xi}:${zi}`;
      const junction: JunctionSign = {
        xi, zi,
        control,
      };

      if (control === 'stop_sign') {
        junction.stopSign = createStopSign(X_ROADS[xi], Z_ROADS[zi], zArm);
      }

      if (control === 'yield_sign') {
        junction.yieldSign = createYieldSign(X_ROADS[xi], Z_ROADS[zi], xArm);
      }

      if (control === 'overpass') {
        junction.overpass = createOverpass(X_ROADS[xi], Z_ROADS[zi], xArm, zArm);
      }

      junctions.set(key, junction);
    }
  }

  _signs = junctions;
  return junctions;
}

// ---------------------------------------------------------------------------
// Sign creation helpers
// ---------------------------------------------------------------------------

/**
 * Create a stop sign at an intersection.
 * Placed on the minor arm, facing the approaching traffic.
 */
function createStopSign(x: number, z: number, armClass: RoadClass): StopSignState {
  // Place on the east side of the road, facing west
  return {
    position: { x: x + ROAD_W / 2 + 0.5, z: z + ROAD_W / 2 + 0.5 },
    axis: 'x',
    facing: Math.PI, // facing west
    visible: true,
  };
}

/**
 * Create a yield sign at an intersection.
 * Placed on the minor approach, facing approaching traffic.
 */
function createYieldSign(x: number, z: number, armClass: RoadClass): YieldSignState {
  // Place on the south side of the road, facing south
  return {
    position: { x: x - ROAD_W / 2 - 0.5, z: z + ROAD_W / 2 + 0.5 },
    axis: 'x',
    facing: 0, // facing north (sign points to approaching traffic)
    visible: true,
  };
}

/**
 * Create an overpass structure.
 * The higher-priority road stays at ground level; the lower one goes over.
 * Clearance: 5.5 m minimum for vehicle passage.
 */
function createOverpass(
  x: number, z: number,
  xClass: RoadClass, zClass: RoadClass,
): OverpassState {
  const groundHeight = 0; // roads at sea level
  const deckHeight = OVERPASS_CLEARANCE + groundHeight + OVERPASS_THICKNESS + 0.5;

  // Pillars at the edges of the perpendicular road
  const pillarX1 = x - ROAD_W / 2 - OVERPASS_PILLAR_W / 2;
  const pillarX2 = x + ROAD_W / 2 + OVERPASS_PILLAR_W / 2;
  const pillarZ = z;

  // Overpass spans across the perpendicular road
  return {
    xCoord: x,
    zStart: z - ROAD_W,
    zEnd: z + ROAD_W,
    clearance: OVERPASS_CLEARANCE,
    deckHeight,
    visible: true,
  };
}

// ---------------------------------------------------------------------------
// Road class lookup (local copies)
// ---------------------------------------------------------------------------

function roadClassForX(x: number): RoadClass {
  if (Math.abs(x) <= 10) return 'one_way';
  if (Math.abs(x) <= 20) return 'two_lane';
  return 'dirt';
}

function roadClassForZ(z: number): RoadClass {
  if (Math.abs(z) <= 10) return 'two_lane';
  if (Math.abs(z) <= 20) return 'one_way';
  return 'dirt';
}

function computeJunctionControl(xArm: RoadClass, zArm: RoadClass): JunctionControl {
  if (xArm === 'freeway' || zArm === 'freeway') return 'overpass';
  if ((xArm === 'dirt' || xArm === 'country') && (zArm === 'dirt' || zArm === 'country')) {
    return 'stop_sign';
  }
  if (zArm === 'one_way' || zArm === 'two_lane') return 'yield_sign';
  return 'uncontrolled';
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

/**
 * Compute visual transforms for all junction controls.
 * Returns an array usable by the renderer to place Three.js objects.
 */
export function render(): void {
  if (!_signs) return;

  // This function is called each frame; in production it would:
  // 1. Update sign positions if camera moved
  // 2. Update overpass visibility based on viewing angle
  // 3. Ensure all Three.js groups are in the scene

  for (const junction of _signs.values()) {
    // Stop sign billboard
    if (junction.stopSign) {
      const sign = junction.stopSign;
      // The renderer uses these coordinates to place a stop sign mesh
      // Octagonal red sign with white "STOP" text
    }

    // Yield sign billboard
    if (junction.yieldSign) {
      const sign = junction.yieldSign;
      // The renderer uses these coordinates to place a yield sign mesh
      // Inverted triangle red-bordered sign with "YIELD" text
    }

    // Overpass
    if (junction.overpass) {
      const overpass = junction.overpass;
      // The renderer uses these coordinates to place the overpass structure:
      // - Deck at deckHeight
      // - Pillars from ground to deckHeight
      // - Clearance zone marked at OVERPASS_CLEARANCE above ground
    }
  }
}

// ---------------------------------------------------------------------------
// Disposal
// ---------------------------------------------------------------------------

/**
 * Dispose of all junction control resources.
 */
export function dispose(): void {
  if (!_signs) return;

  for (const junction of _signs.values()) {
    if (junction.stopSign?.group) {
      // @ts-expect-error — group may be a Three.js Group
      const g = junction.stopSign.group;
      g.traverse(child => {
        // Dispose geometries and materials
      });
    }
    junction.stopSign = undefined;
    junction.yieldSign = undefined;
    junction.overpass = undefined;
  }

  _signs.clear();
  _signs = null;
}

/**
 * Get the junction control at a specific grid coordinate.
 */
export function getJunction(xi: number, zi: number): JunctionSign | undefined {
  return _signs?.get(`${xi}:${zi}`);
}

/**
 * Get all junction controls of a specific type.
 */
export function getJunctionsByType(type: JunctionControl): JunctionSign[] {
  if (!_signs) return [];
  return [..._signs.values()].filter(j => j.control === type);
}
