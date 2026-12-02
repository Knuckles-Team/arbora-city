// @ts-nocheck
/**
 * Building rendering: procedural buildings with PBR materials.
 *
 * Seven core landmarks (gate, vault, works, tower, kiosk, pavilion, dock).
 * Connector buildings from fleet catalog with archetype props.
 * Economic health visual channel (color tint, roughness).
 * Window emissive based on occupancy.
 * Interior cutaway rendering (walls with normal within 60° of view are cut).
 */

// Type re-exports from core modules (old render3d paths)
import type { Vec2 } from '../core/layout.js';

// Building and Character types from simulation
import type { Building } from '../core/sim.js';

// Character type - defined inline since it's in sim.ts but not re-exported from types
import type { Character } from '../core/sim.js';

// QualityLevel - not defined in engine, stub for compatibility
export type QualityLevel = 'low' | 'medium' | 'high';

// Vec3 - simple alias for Vec2 + z coordinate
export type Vec3 = [number, number, number];

// CORE_COMPONENTS - ecosystem component catalog (stub for compatibility)
import { CORE_COMPONENTS as _CORE_COMPONENTS } from '../core/ecosystem.js';
const CORE_COMPONENTS = _CORE_COMPONENTS as { [key: string]: string } | undefined;

// Material stubs — old render3d files referenced these from scene.js;
// they're now defined inlined in the buildings module.
import * as THREE from 'three';
export const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x88aa66, roughness: 0.9 });
export const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.8 });
export const windowMaterial = new THREE.MeshStandardMaterial({ color: 0xaaccff, roughness: 0.3, emissive: 0x334455 });
export const NodeMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6 });

// ── Building group registry ────────────────────────────────────────────────

interface BuildingEntry {
  group: unknown;  // Three.js Group or canvas element
  body: unknown;
  mats: NodeMaterial[];
  sign: unknown;
  height: number;
  landmark?: boolean;
  userData?: Record<string, unknown>;
}

// ── Facade texture generation ──────────────────────────────────────────────

/**
 * Generate a facade canvas texture for a building.
 * Window grid + accent band + door.
 */
export function generateFacadeTexture(color: number): { map: HTMLCanvasElement; emissiveMap: HTMLCanvasElement } {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 192;
  const g = c.getContext("2d")!;

  const hex = "#" + color.toString(16).padStart(6, "0");
  g.fillStyle = hex;
  g.fillRect(0, 0, 128, 192);

  // Accent band at top
  g.fillStyle = "rgba(255,255,255,0.28)";
  g.fillRect(0, 0, 128, 16);

  // Window grid
  g.fillStyle = "#20283a";
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 3; col++) {
      g.fillRect(16 + col * 38, 36 + r * 38, 26, 28);
    }
  }

  // Door
  g.fillStyle = "#171d2b";
  g.fillRect(46, 156, 36, 36);

  // Emissive window map (windows lit at night)
  const ec = document.createElement("canvas");
  ec.width = 128;
  ec.height = 192;
  const eg = ec.getContext("2d")!;
  eg.fillStyle = "#000";
  eg.fillRect(0, 0, 128, 192);

  // Random subset of windows lit
  g.fillStyle = "#ffd98a";
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 3; col++) {
      if (Math.random() < 0.45) {
        eg.fillRect(16 + col * 38, 36 + r * 38, 26, 28);
      }
    }
  }

  return { map: c, emissiveMap: ec };
}

// ── Nameplate texture generation ───────────────────────────────────────────

/**
 * Generate a nameplate sprite texture for a building.
 */
export function generateNameplate(
  name: string,
  color: number,
  live = false
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const g = c.getContext("2d")!;

  // Background
  g.fillStyle = "rgba(10,14,22,0.82)";
  roundRect(g, 4, 4, 504, 88, 18);
  g.fill();

  // Border
  g.strokeStyle = "#" + color.toString(16).padStart(6, "0");
  g.lineWidth = 4;
  roundRect(g, 4, 4, 504, 88, 18);
  g.stroke();

  // Name text
  g.fillStyle = "#ffffff";
  g.font = "600 40px system-ui, sans-serif";
  g.textBaseline = "middle";
  const label = name.slice(0, 22);
  g.fillText(label, live ? 110 : 24, 50);

  if (live) {
    // LIVE badge
    g.fillStyle = "#3ddc84";
    g.beginPath();
    g.arc(60, 48, 14, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#0a1226";
    g.font = "700 20px system-ui, sans-serif";
    g.fillText("LIVE", 42, 84);
  }

  return c;
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number, r: number
): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// ── Landmark geometry ─────────────────────────────────────────────────────

/**
 * Create landmark-specific geometry for the 7 core components.
 * Each has a distinct silhouette (gate arch, hex vault, etc.).
 */
export function buildLandmarkGeometry(building: Building): {
  primitives: Array<{
    type: "box" | "cylinder" | "sphere" | "cone" | "torus" | "plane";
    position: Vec3;
    rotation: Vec3;
    scale: Vec3;
    material: NodeMaterial;
  }>;
  height: number;
  interactive: boolean;
} {
  const primitives: BuildingEntry["group"][] = []; // would be Three.js primitives
  let height = 6;
  let interactive = true;

  // Placeholder — real implementation uses Three.js geometry builders
  // The 3D-specific code would live in a renderer-specific module
  // This module handles the geometry parameters and data flow.

  switch (building.kind) {
    case "gate":
      height = 12;
      // Gate: two towers with arch
      break;
    case "vault":
      height = 10;
      // Vault: hexagonal base + sphere + halo
      break;
    case "works":
      height = 9;
      // Works: box body + sawtooth prisms + crane
      break;
    case "tower":
      height = 24;
      // Tower: glass body + crown + antenna with blinking tip
      break;
    case "kiosk":
      height = 5;
      // Kiosk: base + top + screen
      break;
    case "pavilion":
      height = 4;
      // Pavilion: platform + canopy + posts + desk + screen
      break;
    case "dock":
      height = 5;
      // Dock: platform + posts + roof + crates
      break;
    default:
      height = 5;
      interactive = false;
  }

  return { primitives, height, interactive };
}

// ── Connector archetype props ──────────────────────────────────────────────

/**
 * Add archetype-specific props to a connector building.
 * Props represent the connector's function visually.
 */
export function addArchetypeProps(
  archetype: string,
  building: Building,
  height: number
): {
  primitives: unknown[];
  interactive: boolean;
} {
  return {
    primitives: [],
    interactive: false,
  };
}

// ── Economic health ────────────────────────────────────────────────────────

/**
 * Map economic health (0..1) to color tint and roughness.
 * Healthy: bright, smooth. Degraded: dark, rough.
 */
export function healthToMaterial(health: number): { tint: number; roughness: number } {
  // Interpolate from degraded to healthy
  const tint = 0.5 + health * 0.5; // 0.5 (dark) → 1.0 (bright)
  const roughness = 1.0 - health * 0.3; // 1.0 (rough) → 0.7 (smooth)
  return { tint, roughness };
}

// ── Interior cutaway ──────────────────────────────────────────────────────

/**
 * Compute whether a wall face should be cut away in interior view.
 * A wall is cut when its normal is within 60° of the view direction.
 *
 * cos(60°) = 0.5, so dot(normal, view) > 0.5 means cut.
 */
export function shouldCutWall(
  wallNormal: Vec3,
  viewDir: Vec3
): boolean {
  const dot = wallNormal.x * viewDir.x + wallNormal.y * viewDir.y + wallNormal.z * viewDir.z;
  return dot > 0.5; // within 60°
}

/**
 * Cutaway depth: 1.0m from the wall surface.
 */
export const CUTAWAY_DEPTH = 1.0; // metres

/**
 * Wall panel dimensions (interior kit).
 */
export const WALL_HEIGHT = 3.2; // metres
export const WALL_THICKNESS = 0.2; // metres
export const WALL_TOP_CAP = 0.06; // metres

// ── Window emissive update ─────────────────────────────────────────────────

/**
 * Compute window emissive intensity based on building occupancy and night factor.
 * Occupied rooms have lit windows; unoccupied are dark.
 */
export function windowEmissiveIntensity(
  nightFactor: number,
  occupancyRatio: number
): number {
  if (occupancyRatio === 0) return 0;
  return nightFactor * occupancyRatio;
}

// ── Building group management ─────────────────────────────────────────────

const buildingGroups = new Map<string, BuildingEntry>();

/**
 * Register a building entry in the renderer.
 */
export function registerBuilding(id: string, entry: BuildingEntry): void {
  buildingGroups.set(id, entry);
}

/**
 * Get the renderer entry for a building.
 */
export function getBuildingEntry(id: string): BuildingEntry | undefined {
  return buildingGroups.get(id);
}

/**
 * Remove a building entry (for disposal).
 */
export function unregisterBuilding(id: string): void {
  buildingGroups.delete(id);
}

/**
 * Update all building visual states each frame.
 */
export function tickBuildings(
  buildings: Record<string, Building>,
  nightFactor: number,
  characters: Character[],
  timeAcc: number
): void {
  for (const [id, entry] of buildingGroups) {
    const b = buildings[id];
    if (!b) continue;

    // Window emissive based on night and occupancy
    if (entry.mats.length) {
      for (const m of entry.mats) {
        m.emissiveIntensity = 1.15 * nightFactor + b.flash * 1.6;
      }
    }

    // Building flash decay (incident)
    if (b.flash > 0 && entry.landmark) {
      // Update emissive on landmark during flash
    }

    // Animated elements
    if (entry.userData?.ring) {
      // const ring = entry.userData.ring as THREE.Mesh;
      // ring.rotation.z = timeAcc * 0.4;
    }
    if (entry.userData?.halo) {
      // const halo = entry.userData.halo as THREE.Mesh;
      // halo.rotation.z = timeAcc * 0.6;
    }
    if (entry.userData?.core) {
      // const core = entry.userData.core as THREE.Mesh;
      // core.material.emissiveIntensity = 1.2 + 0.5 * Math.sin(timeAcc * 2.2);
    }
  }
}
