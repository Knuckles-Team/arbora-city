// @ts-nocheck
/**
 * River / waterway rendering — shoreline, waves, and shoreline foam.
 *
 * The waterfront is modelled as a parametric surface along the Z axis.
 * Shoreline detection uses the WATER_Z constant from layout.ts.
 *
 * Three.js is a peer dependency; the module type-checks against
 * Three.js types but does not import them at module scope.
 */

// ---------------------------------------------------------------------------
// Type-only imports
// ---------------------------------------------------------------------------

import type { CityWorld } from "../core/types.js";

// ---------------------------------------------------------------------------
// Constants (mirrored from layout.ts for module independence)
// ---------------------------------------------------------------------------

/** Waterline Z position in world metres */
export const WATER_Z = 24;

/** Shoreline foam band width (metres from waterline) */
const SHORELINE_FOAM_WIDTH = 3.0;

/** Shoreline grass/land band width */
const SHORELINE_GRASS_WIDTH = 4.0;

/** Default wave amplitude in metres */
const WAVE_AMPLITUDE = 0.12;

/** Default wave frequency (radians per metre) */
const WAVE_FREQUENCY = 0.3;

/** Wave speed factor */
const WAVE_SPEED = 0.6;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WaterPatch {
  /** World X centre */
  x: number;
  /** World Z centre */
  z: number;
  /** Width in X */
  width: number;
  /** Depth in Z */
  depth: number;
  /** Subdivision density (segments per axis) */
  segmentsX: number;
  segmentsZ: number;
}

export interface ShorelineSegment {
  /** Z position along the shoreline */
  z: number;
  /** Distance from WATER_Z (0 = at waterline) */
  distance: number;
  /** Foam intensity 0..1 */
  foamIntensity: number;
  /** Current wave height at this point */
  waveHeight: number;
  /** Is this edge-of-water (last land cell before water)? */
  isEdge: boolean;
}

// ---------------------------------------------------------------------------
// Water patch configuration
// ---------------------------------------------------------------------------

/**
 * Default water patch covering the waterfront area.
 * Spans the full X range at the Z waterline.
 */
export function defaultWaterPatch(): WaterPatch {
  return {
    x: 0,
    z: WATER_Z + 5,           // centred on the water area
    width: 140,                // full city width
    depth: 20,                 // extends south from shoreline
    segmentsX: 64,
    segmentsZ: 16,
  };
}

/**
 * Create a pier-side water channel (the gap where the pier extends).
 */
export function pierWaterChannel(): WaterPatch {
  return {
    x: -5,                     // aligned with PIER.x
    z: WATER_Z + 2,
    width: 8,
    depth: 8,
    segmentsX: 8,
    segmentsZ: 4,
  };
}

// ---------------------------------------------------------------------------
// Wave computation
// ---------------------------------------------------------------------------

/**
 * Compute wave height at a given world position and time.
 * Uses a superposition of two sine waves for natural motion.
 */
export function waveHeightAt(
  x: number,
  z: number,
  clock: number,
  timeScale: number,
  amp: number = WAVE_AMPLITUDE,
  freq: number = WAVE_FREQUENCY,
  speed: number = WAVE_SPEED,
): number {
  const t = (clock / 1000) * speed;
  // Two-wave superposition
  return (
    Math.sin(x * freq + t) * amp +
    Math.sin(z * freq * 0.5 + t * 0.7) * amp * 0.6 +
    Math.sin(x * freq * 0.3 + z * freq * 0.2 + t * 1.3) * amp * 0.3
  );
}

/**
 * Compute wave velocity (derivative of height w.r.t. time).
 * Used for particle-based water surface animation.
 */
export function waveVelocityAt(
  x: number,
  z: number,
  clock: number,
  timeScale: number,
  amp: number = WAVE_AMPLITUDE,
  speed: number = WAVE_SPEED,
): number {
  const t = (clock / 1000) * speed;
  return amp * speed * Math.cos(x * WAVE_FREQUENCY + t)
       + amp * 0.6 * speed * 0.7 * Math.cos(z * WAVE_FREQUENCY * 0.5 + t * 0.7);
}

/**
 * Displace a vertex position based on waves.
 * Returns { y: displacement } to be applied to the geometry attribute.
 */
export function computeWaveDisplacement(
  x: number,
  z: number,
  clock: number,
  timeScale: number,
): number {
  return waveHeightAt(x, z, clock, timeScale);
}

// ---------------------------------------------------------------------------
// Shoreline analysis
// ---------------------------------------------------------------------------

/**
 * Analyse the shoreline: find all cells along WATER_Z and compute
 * foam intensity, wave height, and edge-of-water flags.
 *
 * This is called once per frame when weather changes or the shoreline
 * shifts (e.g. during a storm).
 */
export function analyseShoreline(
  width: number = 140,
  step: number = 0.5,
): ShorelineSegment[] {
  const segments: ShorelineSegment[] = [];

  for (let x = -width / 2; x <= width / 2; x += step) {
    const distance = WATER_Z - (x * 0 + WATER_Z);  // always at WATER_Z
    const foamIntensity = Math.max(0, 1 - distance / SHORELINE_FOAM_WIDTH);

    segments.push({
      z: WATER_Z,
      distance: 0,
      foamIntensity: Math.min(1, foamIntensity),
      waveHeight: waveHeightAt(x, WATER_Z, 0, 144),
      isEdge: distance < 0.1,
    });
  }

  return segments;
}

/**
 * Compute the exact shoreline Z for a given X position.
 * Returns WATER_Z always (the city shoreline is a straight line).
 * In more complex terrains this would interpolate between grid cells.
 */
export function shorelineZForX(x: number): number {
  return WATER_Z;
}

/**
 * Check if a position is in the shoreline foam band.
 */
export function isShorelineFoam(z: number): boolean {
  return Math.abs(z - WATER_Z) < SHORELINE_FOAM_WIDTH;
}

/**
 * Check if a position is in the grass/land band just before the water.
 */
export function isShorelineGrass(z: number): boolean {
  return z >= WATER_Z - SHORELINE_GRASS_WIDTH && z < WATER_Z;
}

// ---------------------------------------------------------------------------
// Shoreline foam
// ---------------------------------------------------------------------------

/**
 * Compute foam intensity at a given position.
 * High near the shoreline, zero further out.
 * Also affected by wave height (bigger waves = more foam).
 */
export function foamIntensityAt(
  z: number,
  waveHeight: number,
  baseIntensity: number = 1.0,
): number {
  const distFromShore = Math.max(0, z - WATER_Z);
  const shoreFactor = Math.max(0, 1 - distFromShore / SHORELINE_FOAM_WIDTH);
  const waveFactor = Math.min(1, Math.abs(waveHeight) * 3);
  return baseIntensity * shoreFactor * (0.3 + 0.7 * waveFactor);
}

/**
 * Generate a foam texture atlas strip (reusable for all shoreline segments).
 * The strip encodes foam intensity from 0 (no foam) to 1 (full foam).
 */
export function generateFoamStrip(width: number = 256, height: number = 16): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d")!;

  const gradient = g.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, "rgba(255,255,255,0)");
  gradient.addColorStop(0.3, "rgba(255,255,255,0.5)");
  gradient.addColorStop(0.6, "rgba(200,230,255,0.7)");
  gradient.addColorStop(1, "rgba(180,210,240,0.3)");

  g.fillStyle = gradient;
  g.fillRect(0, 0, width, height);

  // Add random foam specks
  for (let i = 0; i < 200; i++) {
    const fx = Math.random() * width;
    const fy = Math.random() * height;
    const fr = 0.5 + Math.random() * 2;
    g.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.5})`;
    g.beginPath();
    g.arc(fx, fy, fr, 0, Math.PI * 2);
    g.fill();
  }

  return canvas;
}

// ---------------------------------------------------------------------------
// Water depth gradient (for coloring)
// ---------------------------------------------------------------------------

/**
 * Map water depth to a colour.
 * Shallow near shore → lighter blue.
 * Deep → darker blue.
 */
export function waterColorAt(
  z: number,
  depthFactor: number = 0.3,
): { r: number; g: number; b: number } {
  const shallowZ = WATER_Z - 5;
  const deepZ = WATER_Z + 15;
  const t = Math.max(0, Math.min(1, (z - shallowZ) / (deepZ - shallowZ)));

  return {
    r: Math.round(0.30 * (1 - depthFactor * t) + 0.08 * depthFactor * t),
    g: Math.round(0.44 * (1 - depthFactor * t) + 0.15 * depthFactor * t),
    b: Math.round(0.64 * (1 - depthFactor * t) + 0.35 * depthFactor * t),
  };
}

// ---------------------------------------------------------------------------
// Water normal estimation (for lighting)
// ---------------------------------------------------------------------------

/**
 * Estimate the surface normal at a point on the water.
 * Uses finite differences of the wave function.
 */
export function waterNormalAt(
  x: number,
  z: number,
  clock: number,
  timeScale: number,
  delta: number = 0.1,
): { x: number; y: number; z: number } {
  const h0 = waveHeightAt(x, z, clock, timeScale);
  const hx = waveHeightAt(x + delta, z, clock, timeScale);
  const hz = waveHeightAt(x, z + delta, clock, timeScale);

  const dx = hx - h0;
  const dz = hz - h0;

  // Normal: (-∂h/∂x, 1, -∂h/∂z) — upward-facing
  const nx = -dx / delta;
  const nz = -dz / delta;
  const len = Math.sqrt(nx * nx + 1 + nz * nz);

  return { x: nx / len, y: 1 / len, z: nz / len };
}

// ---------------------------------------------------------------------------
// Water update (called each frame from the scene render loop)
// ---------------------------------------------------------------------------

/**
 * Update water geometry attributes based on current clock and weather.
 *
 * In a Three.js context this would directly modify the geometry attribute.
 * Here we compute the values that the renderer applies.
 */
export function updateWaterGeometry(
  clock: number,
  timeScale: number,
  weather: "clear" | "rain" | "fog",
  patches: WaterPatch[],
): Array<{ patchIdx: number; positions: Float32Array }> {
  const waveMultiplier = weather === "rain" ? 2.0 : weather === "fog" ? 1.3 : 1.0;

  return patches.map(patch => {
    const positions = new Float32Array(patch.segmentsX * patch.segmentsZ * 3);
    for (let iz = 0; iz < patch.segmentsZ; iz++) {
      for (let ix = 0; ix < patch.segmentsX; ix++) {
        const idx = (iz * patch.segmentsX + ix) * 3;
        const wx = patch.x + (ix / patch.segmentsX - 0.5) * patch.width;
        const wz = patch.z + (iz / patch.segmentsZ - 0.5) * patch.depth;
        const h = waveHeightAt(wx, wz, clock, timeScale) * waveMultiplier;
        positions[idx] = wx;
        positions[idx + 1] = h;      // Y displacement
        positions[idx + 2] = wz;
      }
    }
    return { patchIdx: 0, positions };
  });
}
