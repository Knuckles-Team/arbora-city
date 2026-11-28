/**
 * Window emissive rendering — window lighting based on building occupancy.
 *
 * Night-time only: windows are dark during day.
 * Flicker based on building economic health.
 * Three.js is a peer dependency; imported lazily.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { Building } from '../types.js';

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

export interface WindowEmissiveState {
  /** Building ID → occupancy level (0-1) */
  occupancy: Map<string, number>;
  /** Building ID → emissive material override */
  emissiveMats: Map<string, THREE.Material | undefined>;
  /** Building ID → flicker seed (for per-building variation) */
  flickerSeeds: Map<string, number>;
  /** Whether the system is active */
  active: boolean;
  /** Building dimensions for window placement */
  dimensions: Map<string, { w: number; d: number }>;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let _state: WindowEmissiveState | null = null;

// ---------------------------------------------------------------------------
// Occupancy management
// ---------------------------------------------------------------------------

/**
 * Initialize the window emissive system.
 * Call once at startup.
 */
export function init(): WindowEmissiveState {
  _state = {
    occupancy: new Map(),
    emissiveMats: new Map(),
    flickerSeeds: new Map(),
    active: true,
    dimensions: new Map(),
  };
  return _state;
}

/**
 * Set the occupancy level for a building.
 * 0 = empty, 1 = full.
 */
export function setOccupancy(buildingId: string, level: number): void {
  if (!_state || !_state.active) return;

  _state.occupancy.set(buildingId, Math.max(0, Math.min(1, level)));

  // Assign a flicker seed if none exists
  if (!_state.flickerSeeds.has(buildingId)) {
    _state.flickerSeeds.set(buildingId, Math.floor(Math.random() * 100000));
  }
}

/**
 * Set the emissive material override for a building.
 * Called by the renderer when it creates building materials.
 */
export function setEmissiveMaterial(buildingId: string, material: THREE.Material): void {
  if (!_state) return;
  _state.emissiveMats.set(buildingId, material);
}

/**
 * Set building dimensions for window pattern calculation.
 */
export function setDimensions(buildingId: string, w: number, d: number): void {
  if (!_state) return;
  _state.dimensions.set(buildingId, { w, d });
}

// ---------------------------------------------------------------------------
// Flicker generation
// ---------------------------------------------------------------------------

/**
 * Compute a flicker factor based on building economic health.
 * Healthy buildings flicker rarely; struggling ones flicker more.
 */
function computeFlicker(buildingId: string, time: number): number {
  if (!_state) return 0;
  const seed = _state.flickerSeeds.get(buildingId) ?? 0;
  const occupancy = _state.occupancy.get(buildingId) ?? 0;

  // Economic health proxies flicker rate
  const health = occupancy;
  const flickerRate = (1 - health) * 0.3 + 0.02; // 0.02 to 0.3 Hz

  // Multi-sine flicker for realism
  const t = time * flickerRate * Math.PI * 2;
  const f1 = Math.sin(t + seed * 0.01) * 0.3;
  const f2 = Math.sin(t * 1.7 + seed * 0.03) * 0.2;
  const f3 = Math.sin(t * 3.3 + seed * 0.07) * 0.1;

  return Math.max(0, Math.min(1, 0.85 + f1 + f2 + f3));
}

// ---------------------------------------------------------------------------
// Window pattern generation (for emissive map creation)
// ---------------------------------------------------------------------------

/**
 * Generate a window emissive pattern for a building.
 * Returns a canvas with lit windows where occupancy > 0.
 */
export function generateWindowPattern(
  buildingId: string,
  w: number, d: number,
  occupancy: number,
): HTMLCanvasElement {
  const cols = Math.max(1, Math.floor(w / 1.5));
  const rows = Math.max(1, Math.floor(d / 2));
  const cellW = w / cols;
  const cellH = d / rows;

  const canvas = document.createElement('canvas');
  canvas.width = cols * 8;
  canvas.height = rows * 8;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1a1a2e'; // dark = off
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Window lit with probability proportional to occupancy
      const lit = Math.random() < occupancy;
      if (lit) {
        ctx.fillStyle = '#ffe4a0';
        ctx.fillRect(c * 8 + 1, r * 8 + 1, 6, 6);
      }
    }
  }

  return canvas;
}

// ---------------------------------------------------------------------------
// Render loop update
// ---------------------------------------------------------------------------

/**
 * Update window emissive intensities each frame.
 *
 * @param nightFactor — 0 = full day, 1 = full night
 * @param time — current clock time in seconds
 */
export function render(nightFactor: number, time: number = 0): void {
  if (!_state || !_state.active) return;

  // During day (nightFactor < 0.1), windows are dark
  if (nightFactor < 0.1) {
    for (const mat of _state.emissiveMats.values()) {
      if (mat && 'emissiveIntensity' in mat) {
        (mat as { emissiveIntensity: number }).emissiveIntensity = 0;
      }
    }
    return;
  }

  for (const [buildingId, mat] of _state.emissiveMats) {
    if (!mat || !('emissiveIntensity' in mat)) continue;

    const occupancy = _state.occupancy.get(buildingId) ?? 0;
    if (occupancy <= 0) {
      (mat as { emissiveIntensity: number }).emissiveIntensity = 0;
      continue;
    }

    const flicker = computeFlicker(buildingId, time);
    const baseIntensity = nightFactor * occupancy * 0.8;

    (mat as { emissiveIntensity: number }).emissiveIntensity = baseIntensity * flicker;
  }
}

// ---------------------------------------------------------------------------
// Disposal
// ---------------------------------------------------------------------------

/**
 * Dispose of the window emissive system.
 */
export function dispose(): void {
  if (!_state) return;

  _state.occupancy.clear();
  _state.emissiveMats.clear();
  _state.flickerSeeds.clear();
  _state.dimensions.clear();
  _state.active = false;
  _state = null;
}

/**
 * Get the current occupancy for a building.
 */
export function getOccupancy(buildingId: string): number {
  return _state?.occupancy.get(buildingId) ?? 0;
}
