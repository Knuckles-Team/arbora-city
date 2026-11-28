/**
 * render3d.ts — 3D renderer entry point.
 *
 * Composes the scene, buildings, characters, roads, traffic, labels,
 * picking, river, trimSheet, and windowEmissive modules into a single
 * public API that the mountCity() harness calls every frame.
 *
 * Three.js is a *peer* dependency — imported lazily so the engine
 * can load without it. The bundler injects Three.js at build time.
 */

// ---------------------------------------------------------------------------
// Lazy Three.js import gate
// ---------------------------------------------------------------------------

let _THREE: typeof import('three') | undefined;
const getThree = () => {
  if (!_THREE) {
    _THREE = (globalThis as any).THREE ?? null;
    if (!_THREE) {
      import('three').then(mod => { _THREE = mod; }).catch(() => { /* keep null */ });
    }
  }
  return _THREE;
};

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { CityWorld, RendererRef } from './types.js';
import { createScene, computeNightFactor, type Scene as SceneObj } from './render3d/scene.js';
import { tickBuildings } from './render3d/buildings.js';

// ---------------------------------------------------------------------------
// Optional submodule imports (lazy so absent Three.js never crashes us)
// ---------------------------------------------------------------------------

/** Characters renderer — Three.js-based animated pawns on roads. */
let tickCharacters: ((
  characters: import('./types.js').Character[],
  world: CityWorld,
  nightFactor: number,
  dt: number,
) => void) | null = null;
try { tickCharacters = require('./render3d/characters.js').tickCharacters; } catch { /* optional */ }

/** Road rendering — lane markings, junctions, signage. */
let tickRoads: ((world: CityWorld, nightFactor: number) => void) | null = null;
try { tickRoads = require('./render3d/roads.js').tickRoads; } catch { /* optional */ }

/** Traffic simulation — vehicles moving along roads. */
let tickTraffic: ((world: CityWorld, dt: number) => void) | null = null;
try { tickTraffic = require('./render3d/traffic.js').tickTraffic; } catch { /* optional */ }

/** Floating labels (building names, character names). */
let tickLabels: ((world: CityWorld, selectedId: string | null) => void) | null = null;
try { tickLabels = require('./render3d/labels.js').tickLabels; } catch { /* optional */ }

/** Raycasting / picking. */
let pickBuilding: ((
  mouseNDC: { x: number; y: number },
  camera: unknown,
  renderer: unknown,
  canvas: HTMLCanvasElement,
) => { kind: string; id: string } | null) | null = null;
let pickCharacter: ((
  mouseNDC: { x: number; y: number },
  camera: unknown,
  renderer: unknown,
  canvas: HTMLCanvasElement,
) => { kind: string; id: string } | null) | null = null;
try {
  const picking = require('./render3d/picking.js');
  pickBuilding = picking.pickBuilding;
  pickCharacter = picking.pickCharacter;
} catch { /* optional */ }

/** River / water surface animation. */
let tickRiver: ((world: CityWorld, dt: number) => void) | null = null;
try { tickRiver = require('./render3d/river.ts').tickRiver; } catch { /* optional */ }

/** Trim-sheet generator for building textures. */
let trimSheet: { generate(): HTMLCanvasElement } | null = null;
try { trimSheet = require('./render3d/trimSheet.js').default; } catch { /* optional */ }

/** Window emissive maps per building. */
let updateWindowEmissive: ((world: CityWorld, nightFactor: number) => void) | null = null;
try { updateWindowEmissive = require('./render3d/windowEmissive.js').updateWindowEmissive; } catch { /* optional */ }

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Render3DOptions {
  quality?: 'low' | 'medium' | 'high';
  reducedMotion?: boolean;
}

export interface Render3D extends RendererRef {
  /** Current Three.js renderer, if available */
  readonly renderer: unknown | null;
  /** Current Three.js scene, if available */
  readonly scene: unknown | null;
  /** Current Three.js camera, if available */
  readonly camera: unknown | null;
  /** Raycaster for picking */
  readonly raycaster: unknown | null;
  /** Pick at screen coordinates (returns hit or null) */
  pickAt(clientX: number, clientY: number): { kind: string; id: string } | null;
  /** Night factor (computed from world clock) */
  readonly nightFactor: number;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Create a 3D renderer that wraps the scene module and all
 * render3d sub-modules.
 */
export function create(container: HTMLElement, world: CityWorld, opts: Render3DOptions = {}): Render3D {
  const { quality = 'medium', reducedMotion = false } = opts;

  // 1. Build the Three.js scene (with WebGPU → WebGL2 → 2D fallback)
  const sceneObj = createScene(container, world, { quality, reducedMotion });

  // 2. Capture Three.js internals from the closure
  const THREE = getThree();
  let renderer: unknown | null = null;
  let scene: unknown | null = null;
  let camera: unknown | null = null;
  let raycaster: unknown | null = null;

  if (THREE) {
    try {
      // The scene module stores renderer/camera/scene on the canvas element
      // via custom properties for cross-module access
      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      renderer = (canvas as any)._renderer ?? null;
      scene = (canvas as any)._scene ?? null;
      camera = (canvas as any)._camera ?? null;
      if (camera && renderer) {
        raycaster = new THREE.Raycaster();
      }
    } catch { /* Three.js may not be ready yet */ }
  }

  let selectedId: string | null = null;
  let speechBubbles: { characterId: string; text: string; removed: boolean }[] = [];

  return {
    // ---- Core lifecycle ---------------------------------------------------

    render(dt: number): void {
      const nf = computeNightFactor(world.clock, world.timeScale);

      // Scene-level render (lights, water, weather)
      sceneObj.render(dt);

      // Sub-module ticks
      tickBuildings?.(world.buildings, nf, world.characters, dt);
      tickCharacters?.(world.characters, world, nf, dt);
      tickRoads?.(world, nf);
      tickTraffic?.(world, dt);
      tickLabels?.(world, selectedId);
      tickRiver?.(world, dt);
      updateWindowEmissive?.(world, nf);

      // Decay flash
      for (const b of Object.values(world.buildings)) {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 0.8);
      }
    },

    focus(x: number, z: number): void {
      sceneObj.focus(x, z);
    },

    overview(): void {
      sceneObj.overview();
    },

    setSelected(hit: { kind: string; id: string } | null): void {
      selectedId = hit?.id ?? null;
      sceneObj.setSelected(hit);
    },

    say(characterId: string, text: string): void {
      // Register a speech bubble (UI layer renders it)
      speechBubbles.push({ characterId, text, removed: false });
      setTimeout(() => {
        const b = speechBubbles.find(s => s.characterId === characterId && !s.removed);
        if (b) b.removed = true;
      }, 4000);
    },

    onResize(w: number, h: number): void {
      sceneObj.onResize(w, h);
    },

    dispose(): void {
      sceneObj.dispose();
      selectedId = null;
      speechBubbles = [];
    },

    // ---- Inspectors (for dev / test) ---------------------------------------

    get renderer(): unknown | null { return renderer; },
    get scene(): unknown | null { return scene; },
    get camera(): unknown | null { return camera; },
    get raycaster(): unknown | null { return raycaster; },
    get nightFactor(): number {
      return computeNightFactor(world.clock, world.timeScale);
    },

    // ---- Picking ------------------------------------------------------------

    pickAt(clientX: number, clientY: number): { kind: string; id: string } | null {
      if (!raycaster || !camera || !renderer) return null;

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const ndc = {
        x: ((clientX - rect.left) / rect.width) * 2 - 1,
        y: -((clientY - rect.top) / rect.height) * 2 + 1,
      };

      // Try building hit first
      const bHit = pickBuilding?.(ndc, camera, renderer, canvas);
      if (bHit) return bHit;

      // Then character hit
      return pickCharacter?.(ndc, camera, renderer, canvas) ?? null;
    },
  };
}

// ---------------------------------------------------------------------------
// Re-exports
// ---------------------------------------------------------------------------

export { computeNightFactor } from './render3d/scene.js';
export type { SceneOptions as Render3DSceneOptions, WeatherType, BackendKind } from './render3d/scene.js';
