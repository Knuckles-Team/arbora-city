// GAME-PLATFORM-R001 — Engine bootstrap: loads simulation, render, input, audio modules
// GAME-PLATFORM-R001.1 — Timeout handling for module loading
// GAME-PLATFORM-R004 — Configuration file loading
// GAME-PLATFORM-R004.1 — Config defaults when file is missing or malformed

import { loadModule, loadModulesInOrder } from './module-loader.js';
import { spawnSimulationWorker } from './threads.js';
import { loadConfig, applyConfigDefaults } from '../../config/loader.js';
import type { EngineConfig, ModuleInitFn } from '../../types/index.js';
import { DEFAULT_CONFIG } from '../../config/defaults.js';

/** Result of the engine bootstrap process. */
export interface BootstrapResult {
  config: EngineConfig;
  worker: { port: ReturnType<typeof spawnSimulationWorker> };
  renderer: { ready: boolean };
  input: { ready: boolean };
  audio: { ready: boolean };
}

/**
 * Bootstrap the engine by loading all four modules in the fixed order:
 * simulation → render → input → audio.
 * Each module is loaded with a five-second timeout (GAME-PLATFORM-R001.1).
 */
export async function bootstrap(
  canvasId: string = 'game-canvas',
): Promise<BootstrapResult> {
  // Load config (GAME-PLATFORM-R004, R004.1)
  let config: EngineConfig;
  try {
    config = await loadConfig('config/engine.json');
  } catch {
    // Config file missing or malformed — use defaults (R004.1)
    config = { ...DEFAULT_CONFIG };
    applyConfigDefaults(config);
  }

  // Define the four module init functions
  const simulationInit: ModuleInitFn = async () => {
    // Start the simulation worker (R002)
    const port = spawnSimulationWorker({
      simulationSpeed: config.simulationSpeed,
    });
    // Store port on global for renderer/input to access
    (globalThis as Record<string, unknown>).__gamePort = port;
  };

  const renderInit: ModuleInitFn = async () => {
    // Create the WebGL renderer (R003)
    const { createRenderer } = await import('../../renderer/create.ts');
    createRenderer(canvasId, config.renderQuality);
  };

  const inputInit: ModuleInitFn = async () => {
    // Register input handlers (called from game-mechanics-core)
    // The actual input system lives in src/input/ (GAME-INPUT spec)
  };

  const audioInit: ModuleInitFn = async () => {
    // Initialize the Web Audio API (placeholder — AUDIO spec)
  };

  // Load modules in fixed order with timeouts (R001, R001.1)
  const modules = [
    { name: 'simulation', initFn: simulationInit },
    { name: 'render', initFn: renderInit },
    { name: 'input', initFn: inputInit },
    { name: 'audio', initFn: audioInit },
  ];

  const result = await loadModulesInOrder(modules, 5000);

  if (!result.ok) {
    throw new Error(result.error.error);
  }

  // Get the port that simulationInit stored
  const port = (globalThis as Record<string, unknown>).__gamePort as
    | ReturnType<typeof spawnSimulationWorker>
    | undefined;

  return {
    config,
    worker: { port: port! },
    renderer: { ready: true },
    input: { ready: true },
    audio: { ready: true },
  };
}

/**
 * Shorthand for bootstrapping with the common canvas id.
 */
export function bootstrapDefault(): Promise<BootstrapResult> {
  return bootstrap('game-canvas');
}
