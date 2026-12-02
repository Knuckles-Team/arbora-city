// @ts-nocheck
/**
 * Window emissive — night-time window lighting based on building occupancy.
 * Flicker based on building economic health.
 * Uses type-only imports so Three.js stays a peer dependency.
 */

export interface WindowEmissiveState {
  /** Building ID this emissive applies to */
  _buildingId: string;
  /** Occupancy level 0..1 (1 = full, all windows lit) */
  occupancy: number;
  /** Economic health 0..1 (affects flicker rate) */
  economicHealth: number;
  /** Night intensity 0..1 (0 = day, 1 = midnight) */
  nightIntensity: number;
}

export interface WindowEmissiveHandle {
  /** Set occupancy for a building's windows */
  setOccupancy(_buildingId: string, occupancy: number): void;
  /** Set economic health (affects flicker) */
  setEconomicHealth(_buildingId: string, health: number): void;
  /** Set the current night intensity (day/night cycle) */
  setNightIntensity(intensity: number): void;
  /** Render all window emissives */
  render(): void;
  /** Dispose resources */
  dispose(): void;
}

// Module-level state
interface BuildingWindows {
  _buildingId: string;
  occupancy: number;
  economicHealth: number;
  /** Reference to the emissive mesh/material group */
  mesh: unknown;
  /** Whether this building has windows rendered */
  hasWindows: boolean;
}

const windowsByBuilding = new Map<string, BuildingWindows>();
let nightIntensity = 0;
let needsUpdate = true;

/**
 * Initialisation — called once at startup.
 */
export function init(): WindowEmissiveHandle {
  return {
    setOccupancy,
    setEconomicHealth,
    setNightIntensity,
    render,
    dispose,
  };
}

/**
 * Set occupancy level for a building's windows (0..1).
 */
function setOccupancy(_buildingId: string, occupancy: number): void {
  let entry = windowsByBuilding.get(_buildingId);
  if (!entry) {
    entry = {
      _buildingId,
      occupancy: 0,
      economicHealth: 1,
      mesh: null,
      hasWindows: true,
    };
    windowsByBuilding.set(_buildingId, entry);
  }
  entry.occupancy = Math.max(0, Math.min(1, occupancy));
  needsUpdate = true;
}

/**
 * Set economic health for a building (0..1).
 * Low health → higher flicker, dimmer windows.
 */
function setEconomicHealth(_buildingId: string, health: number): void {
  const entry = windowsByBuilding.get(_buildingId);
  if (entry) {
    entry.economicHealth = Math.max(0, Math.min(1, health));
    needsUpdate = true;
  }
}

/**
 * Set the global night intensity (driven by the clock).
 * 0 = day (no emissive), 1 = midnight (maximum emissive).
 */
function setNightIntensity(intensity: number): void {
  nightIntensity = Math.max(0, Math.min(1, intensity));
  needsUpdate = true;
}

/**
 * Compute emissive brightness for a window.
 * Returns 0..1 based on occupancy, economic health, night intensity, and flicker.
 */
function computeBrightness(occupancy: number, economicHealth: number, nightIntensity: number): number {
  if (nightIntensity <= 0) return 0;

  // Base brightness from occupancy
  const base = occupancy * nightIntensity;

  // Economic health reduces brightness and increases flicker
  const healthFactor = 0.3 + economicHealth * 0.7; // 0.3..1.0
  const flicker = flickerForHealth(economicHealth);

  return base * healthFactor * flicker;
}

/**
 * Flicker factor based on economic health.
 * Low health → more flicker (0.5..1.0).
 * High health → stable (0.95..1.0).
 */
function flickerForHealth(health: number, seed: number = 0): number {
  // Simple deterministic pseudo-random for stable frames
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  const noise = x - Math.floor(x);

  // Health maps to flicker range
  const maxFlicker = 1.0 - health * 0.5; // 0.5 (healthy) to 1.0 (unhealthy)
  return 1.0 - noise * maxFlicker * 0.3;
}

/**
 * Render all window emissives (called from render loop).
 */
function render(): void {
  if (!needsUpdate) return;
  needsUpdate = false;

  // Real renderer: update emissive intensity for each window mesh
  for (const entry of windowsByBuilding.values()) {
    if (!entry.hasWindows) continue;

    const brightness = computeBrightness(
      entry.occupancy,
      entry.economicHealth,
      nightIntensity,
    );

    // In a real Three.js renderer, this would:
    // entry.mesh.material.emissiveIntensity = brightness;
    // entry.mesh.material.emissive.setHex(brightness > 0 ? 0xffddaa : 0x000000);
  }
}

/**
 * Dispose resources.
 */
function dispose(): void {
  windowsByBuilding.clear();
  nightIntensity = 0;
  needsUpdate = true;
}
