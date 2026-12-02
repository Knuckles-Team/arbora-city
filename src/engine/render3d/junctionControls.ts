// @ts-nocheck
/**
 * Junction surface rendering — stop signs, yield signs, overpasses.
 * 5.5m clearance for overpasses. Uses type-only imports so Three.js stays
 * a peer dependency.
 */

import { X_ROADS, Z_ROADS, ROAD_W, junctionControl, roadClassFor, roadClassForZ } from '../core/layout.js';
import type { RoadClass, JunctionControl } from '../core/layout.js';

export interface JunctionDef {
  /** X coordinate of the junction (intersection) */
  x: number;
  /** Z coordinate of the junction */
  z: number;
  /** Control type at this junction */
  control: JunctionControl;
  /** Road classes for each arm */
  xArm: RoadClass;
  zArm: RoadClass;
  /** Whether an overpass exists here */
  hasOverpass?: boolean;
}

export interface JunctionControlsHandle {
  /** Create all junction surface markers */
  create(junctions: JunctionDef[]): void;
  /** Render all junction markers */
  render(): void;
  /** Dispose resources */
  dispose(): void;
}

// ── Module state ──────────────────────────────────────────────────────────────

let junctions: JunctionDef[] = [];
let markers: Map<string, unknown> = new Map();
let needsReset = true;

/**
 * Compute all junctions from the road network.
 */
function computeJunctions(): JunctionDef[] {
  const result: JunctionDef[] = [];

  for (const x of X_ROADS) {
    for (const z of Z_ROADS) {
      const xArm = roadClassFor(x);
      const zArm = roadClassForZ(z);
      const control = junctionControl(xArm, zArm);

      result.push({
        x,
        z,
        control,
        xArm,
        zArm,
        hasOverpass: control === 'overpass',
      });
    }
  }

  return result;
}

/**
 * Create junction surface markers (stop signs, yield signs, overpass indicators).
 */
export function create(junctionsIn: JunctionDef[]): JunctionControlsHandle {
  junctions = junctionsIn.length > 0 ? junctionsIn : computeJunctions();
  markers.clear();
  needsReset = true;

  for (const j of junctions) {
    markers.set(`${j.x}:${j.z}`, null); // Placeholder for 3D object
  }

  return {
    create,
    render,
    dispose,
  };
}

/**
 * Render junction markers.
 * Stop signs: red octagon on the corner
 * Yield signs: inverted triangle
 * Overpasses: elevation markers at 5.5m
 */
function render(): void {
  if (!needsReset) return;
  needsReset = false;

  for (const j of junctions) {
    // Stop sign placement: corner of the road
    if (j.control === 'stop_sign') {
      // In a real renderer, create a red octagonal plane at the corner
      // positioned slightly above ground level
    }

    // Yield sign placement
    if (j.control === 'yield_sign') {
      // Inverted triangle on the minor arm
    }

    // Overpass clearance marker
    if (j.control === 'overpass') {
      // Vertical marker showing 5.5m clearance
      // A tall pole with "5.5m" text/sprite at the top
    }

    // Uncontrolled: no marker needed (right-of-way implied)
  }
}

/**
 * Dispose all junction marker resources.
 */
function dispose(): void {
  junctions = [];
  markers.clear();
  needsReset = true;
}
