// Arbora City engine: the main entry point.
// No network code here — network is handled by the source module.
//
// Wire together: render3d, render2d, avatar, audio, accessibility,
// performance, interiors, traffic, economy, worldgen, sim, events,
// layout, assets, ecosystem, clock, replay, ui.

import type { CitySource } from '../source/index.js';
import { world, initSim, tickSim, dispatchTask, getWorld } from './sim.js';
import { bus, makeEvent, setMode } from './events.js';
import { pinBytes, pinnedBytes } from './assets.js';
import { init as perfInit, tick as perfTick, getPerf as getPerfSnap } from './performance.js';

// New modules
import { create as createRender3D, type Render3D, type Render3DOptions } from './render3d.js';
import { init as initRender2D, type Render2D, type Render2DOptions } from './render2d.js';
import { initAvatar, type AvatarOpts } from './avatar.js';
import { initAudio, type AudioOpts } from './audio.js';
import { initAccessibility, type AccessibilityOpts } from './accessibility.js';
import { initInteriors, type InteriorsOpts } from './interiors.js';
import { init as initTraffic, type TrafficHandle } from './traffic.js';
import { init as initEconomy, type EconomyHandle } from './economy.js';
import { init as initWorldGen, type WorldGenOpts } from './worldgen.js';

// Re-exported engine types (from layout)
import { PLOTS, X_ROADS, Z_ROADS, WATER_Z, isNight, buildRoadNetwork } from './layout.js';

// ---- UI type (resolved at runtime) -----------------------------------------

type UIRef = {
  tick(dt: number): void;
  select(hit: { kind: string; id: string } | null): void;
  refresh(): void;
};

// ---- Mount options ----------------------------------------------------------

export interface MountOptions {
  /** The data source for city events */
  source: CitySource;
  /** Base URL for kit assets */
  kitBaseUrl?: string;
  /** Quality preset */
  quality?: 'low' | 'medium' | 'high';
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Renderer choice: '3d' | '2d' | 'auto' */
  renderer?: '3d' | '2d' | 'auto';
}

// ---- CityHandle -------------------------------------------------------------

export interface CityHandle {
  /** Dispatch a task to an idle agent */
  dispatch(): boolean;
  /** Onboard a connector by ID */
  onboard(connectorId: string): boolean;
  /** Focus the camera on a world position */
  focus(x: number, z: number): void;
  /** Reset camera to overview */
  overview(): void;
  /** Set selected character or building */
  setSelected(hit: { kind: string; id: string } | null): void;
  /** Get performance data */
  getPerf(): { fps: number; drawCalls: number; frameTime: number; heapDelta: number };
  /** Get current world state (read-only) */
  getState(): typeof world;
  /** Set simulation speed */
  speed(v: number): void;
  /** Dispose all engine subsystems */
  dispose(): void;
}

// ---- Mount function ---------------------------------------------------------

export function mountCity(container: HTMLElement, options: MountOptions): CityHandle {
  const { source, kitBaseUrl = '', quality = 'medium', reducedMotion = false, renderer: preferredRenderer = 'auto' } = options;

  // 1. Verify assets from the lockfile (if available)
  verifyAssets().catch(err => {
    bus.emit(makeEvent('asset.failed', {}, `Asset verification failed: ${err}`));
  });

  // 2. Initialize the simulation
  initSim();

  // 2b. Initialise the performance monitor
  perfInit();

  // 2c. Initialize worldgen (procedural content)
  const worldGen = initWorldGen(world, { quality, kitBaseUrl });

  // 2d. Initialize the economy subsystem
  const economy = initEconomy(world, { quality });

  // 2e. Initialize the traffic subsystem
  const traffic = initTraffic(world, { quality });

  // 2f. Initialize the avatar subsystem
  const avatar = initAvatar(world, { reducedMotion });

  // 2g. Initialize the audio subsystem (ambient city sounds)
  const audio = initAudio({ reducedMotion });

  // 2h. Initialize the accessibility subsystem
  const accessibility = initAccessibility({ reducedMotion });

  // 2i. Initialize interiors (building interior data)
  const interiors = initInteriors(world, { quality });

  // 3. Set the mode based on the source
  const mode = source.kind === 'demo' ? 'simulated' : 'live';
  setMode(mode);
  bus.emit(makeEvent('mode.selected', { mode }, mode === 'simulated' ? 'Running on the deterministic simulation' : 'Streaming live platform events'));

  // 4. Initialize the renderer (3D or 2D)
  const renderer = pickRenderer(container, world, quality, reducedMotion, preferredRenderer);

  // 5. Initialize the UI
  const ui = initUI(world, renderer, {
    dispatch: () => dispatchTask(),
    onboard: (id) => {
      const success = bus.emit(makeEvent('operator.dispatched', { building: id }, `Onboarding connector ${id}`));
      // Onboarding is handled by the connector onboarding system
    },
    focus: (x, z) => renderer.focus(x, z),
    overview: () => renderer.overview(),
    setSelected: (hit) => renderer.setSelected?.(hit),
    speed: (v) => { /* handled by clock */ },
  });

  // 6. Set up resize observer
  const ro = new ResizeObserver(() => {
    renderer.onResize(container.clientWidth, container.clientHeight);
  });
  ro.observe(container);

  // 7. Start the render loop
  let last = performance.now();
  let fpsAccum = 0;
  let fpsCount = 0;
  let fps = 60;

  function frame(now: number) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    // Performance tracking
    fpsAccum += dt;
    fpsCount++;
    if (fpsAccum >= 1) {
      fps = Math.round(fpsCount / fpsAccum);
      fpsAccum = 0;
      fpsCount = 0;
    }

    if (speed > 0) {
      tickSim(dt * world.timeScale * speed, dt * speed);
    }

    // Tick subsystems
    traffic.tick(dt);
    economy.tick(dt);
    avatar.tick(dt);
    interiors.tick(dt);

    const frameStart = performance.now();
    renderer.render(dt);
    ui.tick(dt);
    const frameTimeMs = performance.now() - frameStart;

    perfTick(dt, 0, frameTimeMs);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 8. Speed control
  let speed = 1;

  // Handle URL-provided speed (?speed=0|1|2|4)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(location.search);
    const urlSpeed = parseFloat(params.get('speed') || '1');
    if (Number.isFinite(urlSpeed) && urlSpeed >= 0 && urlSpeed <= 4) {
      speed = urlSpeed;
    }
  }

  // 9. Listen for live events from the source
  setupSourceBridge(source);

  // 10. Return the handle
  const handle: CityHandle = {
    dispatch: () => dispatchTask(),
    onboard: (id) => onboardConnector(id),
    focus: renderer.focus,
    overview: renderer.overview,
    setSelected: renderer.setSelected,
    getPerf: () => { const s = getPerfSnap(0); return { fps: s.fps, drawCalls: s.drawCalls, frameTime: s.frameTime, heapDelta: s.heapDelta }; },
    getState: getWorld,
    speed: (v) => { speed = Math.max(0, Math.min(4, v)); },
    dispose: () => {
      ro.disconnect();
      renderer.dispose();
      source.close();
      audio.dispose?.();
      traffic.dispose?.();
      economy.dispose?.();
    },
  };

  return handle;
}

// ---- Asset verification -----------------------------------------------------

async function verifyAssets(): Promise<void> {
  let lock: { files: { [path: string]: { sha256: string; bytes: number } } };
  try {
    const resp = await fetch('assets.lock.json');
    lock = await resp.json();
  } catch {
    console.warn('[city] lockfile unavailable, skipping verification');
    return;
  }

  const results = await Promise.all(Object.entries(lock.files).map(async ([path, spec]) => {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const buf = await (await fetch(path)).arrayBuffer();
        if (buf.byteLength !== spec.bytes) throw new Error(`size ${buf.byteLength} != ${spec.bytes}`);
        const digest = await crypto.subtle.digest('SHA-256', buf);
        const hash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
        if (hash !== spec.sha256) throw new Error(`sha ${hash} != ${spec.sha256}`);
        pinBytes(path, buf);
        return { path, ok: true };
      } catch (err) {
        if (attempt === 2) return { path, ok: false, err: String(err) };
      }
    }
  }));

  for (const r of results) {
    if (r.ok) bus.emit(makeEvent('asset.verified', {}, `${r.path} verified`));
    else bus.emit(makeEvent('asset.failed', {}, `${r.path}: ${r.err}`));
  }
}

// ---- Renderer selection -----------------------------------------------------

function pickRenderer(
  container: HTMLElement,
  w: typeof world,
  quality: 'low' | 'medium' | 'high',
  reducedMotion: boolean,
  preferred: '3d' | '2d' | 'auto',
): RendererRef {
  // Forced 2D (e.g. for embed or performance-critical contexts)
  if (preferred === '2d') {
    return initRender2D(container, w, { quality, reducedMotion });
  }

  // Try 3D first, fall back to 2D
  if (preferred === '3d' || preferred === 'auto') {
    // Check WebGL availability
    const hasGL = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch { return false; }
    })();

    if (hasGL) {
      return createRender3D(container, w, { quality, reducedMotion });
    }
  }

  // Fallback to 2D
  return initRender2D(container, w, { quality, reducedMotion });
}

// ---- Source bridge ----------------------------------------------------------

function setupSourceBridge(source: CitySource): void {
  if (source.kind === 'demo') return;

  // Poll for events from the source
  let lastSeq: number | null = null;
  setInterval(async () => {
    try {
      const events = await source.events({ afterSeq: lastSeq, activity: null });
      for (const evt of events) {
        const injected = bus.emit(makeEvent(evt.type as any, evt.refs || {}, evt.detail || ''));
        if (injected) {
          lastSeq = parseInt(evt.id?.replace('ev-', '') || '0') || lastSeq;
        }
      }
      // Update presence from source
      const presence = await source.presence();
      // Could update avatar position here
    } catch {
      // Source unavailable — the city falls back to simulation
    }
  }, source.kind === 'arbora' ? 1000 : 5000);
}

// ---- Connector onboarding ---------------------------------------------------

function onboardConnector(connectorId: string): boolean {
  return bus.emit(makeEvent('connector.joined', { building: connectorId }, `Connector ${connectorId} onboarding requested`))
    ? !!dispatchTask() : false;
}

// ---- Re-export core types and functions -------------------------------------

export { world, initSim, tickSim, dispatchTask, getWorld } from './sim.js';
export { bus, makeEvent, setMode } from './events.js';
export { pinBytes, pinnedBytes } from './assets.js';
export { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER } from './ecosystem.js';
export { PLOTS, X_ROADS, Z_ROADS, WATER_Z, isNight, buildRoadNetwork } from './layout.js';
export {
  TARGET_FPS,
  MAX_DRAW_CALLS,
  TARGET_FRAME_TIME_MS,
  checkBudgets,
  getDebugHUD,
  type BudgetCheck,
  type BudgetViolation,
  type DebugHUD,
  type PerfSnapshot,
  type Severity,
} from './performance.js';

// Re-export render modules
export { create as createRender3D, computeNightFactor, type Render3D, type Render3DOptions, type Render3DSceneOptions, type WeatherType, type BackendKind } from './render3d.js';
export { init as initRender2D, type Render2D, type Render2DOptions } from './render2d.js';

// Re-export engine modules
export { initAvatar, type AvatarOpts } from './avatar.js';
export { initAudio, type AudioOpts } from './audio.js';
export { initAccessibility, type AccessibilityOpts } from './accessibility.js';
export { initInteriors, type InteriorsOpts } from './interiors.js';
export { init as initTraffic, type TrafficHandle } from './traffic.js';
export { init as initEconomy, type EconomyHandle } from './economy.js';
export { init as initWorldGen, type WorldGenOpts } from './worldgen.js';

// ---- Default export ---------------------------------------------------------

export default {
  mountCity,
  dispatchTask,
  setMode,
};
