/**
 * River / waterway rendering — shoreline at WATER_Z, water surface with
 * waves and shoreline foam.
 *
 * Three.js is a peer dependency; imported lazily.
 * All geometry generation is delegated here; actual Three.js objects
 * are created when Three.js is available.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { WaterwaySegment } from '../worldgen.js';
import { WATER_Z } from '../engine/layout.js';

// ---------------------------------------------------------------------------
// Lazy Three.js import
// ---------------------------------------------------------------------------

let _THREE: typeof import('three') | undefined;
function getThree(): typeof import('three') | undefined {
  if (!_THREE) {
    _THREE = (globalThis as any).THREE ?? null;
    if (!_THREE) {
      import('three').then(mod => { _THREE = mod; }).catch(() => { /* keep null */ });
    }
  }
  return _THREE;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WaterRenderState {
  /** Main water surface mesh (plane) */
  surfaceMesh: unknown;
  /** Water material (for wave updates) */
  material: unknown;
  /** Vertex position attribute for wave animation */
  positionAttr: unknown;
  /** Vertex count */
  vertexCount: number;
  /** Foam strip geometry around shoreline */
  foamMesh: unknown;
  /** Foam material */
  foamMaterial: unknown;
  /** Shoreline segments: x-range at each Z coordinate */
  shoreline: { coord: number; xStart: number; xEnd: number }[];
  /** Whether the system is active */
  active: boolean;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let _state: WaterRenderState | null = null;
const WAVE_SPEED = 0.6;
const WAVE_AMPLITUDE = 0.12;
const FOAM_WIDTH = 2.0; // metres from shoreline

// ---------------------------------------------------------------------------
// Creation / disposal
// ---------------------------------------------------------------------------

/**
 * Create the water rendering state.
 *
 * @param segments — waterway segments from worldgen (shaped coastlines)
 */
export function createWater(segments: WaterwaySegment[] = []): WaterRenderState {
  const THREE = getThree();
  if (!THREE) {
    // Stubs when Three.js is not available yet
    _state = {
      surfaceMesh: null,
      material: null,
      positionAttr: null,
      vertexCount: 0,
      foamMesh: null,
      foamMaterial: null,
      shoreline: computeShoreline(segments),
      active: true,
    };
    return _state;
  }

  // --- 1. Main water surface (plane with wave-displaced vertices) --------
  const surfaceGeo = new THREE.PlaneGeometry(200, 60, 128, 32);
  surfaceGeo.rotateX(-Math.PI / 2);

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: 0x236fa3,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
    metalness: 0.6,
    side: THREE.DoubleSide,
  });

  const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
  surfaceMesh.position.z = WATER_Z; // position at shoreline
  surfaceMesh.receiveShadow = true;

  // --- 2. Foam strips along shoreline edges -------------------------------
  const foamGeo = new THREE.PlaneGeometry(200, FOAM_WIDTH * 2, 64, 2);
  foamGeo.rotateX(-Math.PI / 2);

  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xd4eaf7,
    transparent: true,
    opacity: 0.5,
    roughness: 1.0,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.position.z = WATER_Z;
  foamMesh.position.y = 0.02; // just above water

  if (_state && _state.active) {
    // Already exists — update
  }

  _state = {
    surfaceMesh,
    material: surfaceMat,
    positionAttr: surfaceGeo.getAttribute('position'),
    vertexCount: surfaceGeo.getAttribute('position').count,
    foamMesh,
    foamMaterial: foamMat,
    shoreline: computeShoreline(segments),
    active: true,
  };

  return _state;
}

/**
 * Compute shoreline segments from waterway segments.
 */
function computeShoreline(segments: WaterwaySegment[]): WaterRenderState['shoreline'] {
  const shoreline: WaterRenderState['shoreline'] = [];
  for (const seg of segments) {
    shoreline.push({
      coord: (seg.z1 + seg.z2) / 2,
      xStart: Math.min(seg.x1, seg.x2) - seg.width / 2,
      xEnd: Math.max(seg.x1, seg.x2) + seg.width / 2,
    });
  }
  // Add default shoreline at WATER_Z
  shoreline.push({ coord: WATER_Z, xStart: -100, xEnd: 100 });
  return shoreline;
}

// ---------------------------------------------------------------------------
// Wave animation
// ---------------------------------------------------------------------------

/**
 * Update water vertex positions with wave animation.
 * Shoreline foam is boosted near the water edge.
 *
 * @param time — current clock time in seconds (used for wave phase)
 */
export function updateWaves(time: number): void {
  if (!_state || !_state.active || !_state.positionAttr) return;

  const positions = _state.positionAttr as { getX(i: number): number; setZ(i: number, v: number): void; needsUpdate: boolean };
  const count = _state.vertexCount;
  const speed = WAVE_SPEED;
  const amp = WAVE_AMPLITUDE;

  for (let i = 0; i < count; i++) {
    const x = positions.getX(i);
    const worldZ = x + WATER_Z; // plane is rotated, local Y ≈ world Z

    // Two sine waves for natural look
    const wave1 = Math.sin(x * 0.3 + time * speed) * amp;
    const wave2 = Math.sin(worldZ * 0.5 + time * speed * 0.7) * amp * 0.6;

    let wave = wave1 + wave2;

    // Shoreline foam: boost waves near WATER_Z edge
    const distFromShore = Math.abs(worldZ - WATER_Z);
    if (distFromShore < FOAM_WIDTH) {
      const foamFactor = 1 - distFromShore / FOAM_WIDTH;
      wave += foamFactor * 0.15;
    }

    positions.setZ(i, wave);
  }
  positions.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

/**
 * Render the water surface.
 * Called each frame by the main render loop.
 * The surface mesh and foam are already in the Three.js scene;
 * this function just ensures visibility and material state.
 */
export function render(): void {
  if (!_state || !_state.active) return;

  // Update material based on time-of-day
  if (_state.material) {
    const mat = _state.material as THREE.MeshStandardMaterial & { opacity?: number };
    if (mat.opacity !== undefined) {
      // Could modulate opacity based on weather
    }
  }
}

// ---------------------------------------------------------------------------
// Disposal
// ---------------------------------------------------------------------------

/**
 * Dispose of all water rendering resources.
 */
export function dispose(): void {
  if (!_state) return;

  const THREE = getThree();
  if (THREE && _state.surfaceMesh) {
    const mesh = _state.surfaceMesh as THREE.Mesh;
    mesh.geometry?.dispose();
  }
  if (THREE && _state.foamMesh) {
    const mesh = _state.foamMesh as THREE.Mesh;
    mesh.geometry?.dispose();
  }

  _state.surfaceMesh = null;
  _state.material = null;
  _state.positionAttr = null;
  _state.foamMesh = null;
  _state.foamMaterial = null;
  _state.shoreline = [];
  _state.active = false;
  _state = null;
}

// ---------------------------------------------------------------------------
// Shallow-water lookup
// ---------------------------------------------------------------------------

/**
 * Check if a world position is near the shoreline (within foam width).
 */
export function isNearShoreline(x: number, z: number): boolean {
  if (z >= WATER_Z - FOAM_WIDTH && z <= WATER_Z + FOAM_WIDTH) return true;
  for (const seg of _state?.shoreline ?? []) {
    if (z >= seg.coord - FOAM_WIDTH && z <= seg.coord + FOAM_WIDTH) {
      if (x >= seg.xStart && x <= seg.xEnd) return true;
    }
  }
  return false;
}
