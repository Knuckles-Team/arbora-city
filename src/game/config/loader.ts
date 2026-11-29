// GAME-PLATFORM-R004 — Configuration file loading
// GAME-PLATFORM-R004.1 — Config defaults used on failure

import { DEFAULT_CONFIG } from './defaults.js';
import type { EngineConfig } from '../types/index.js';

/**
 * Load the engine configuration from a JSON file.
 * Falls back to default config on any error.
 */
export async function loadConfig(path: string): Promise<EngineConfig> {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();

    // Validate required fields — use defaults for missing ones
    const config: Partial<EngineConfig> = {
      renderQuality: json.renderQuality ?? DEFAULT_CONFIG.renderQuality,
      simulationSpeed: json.simulationSpeed ?? DEFAULT_CONFIG.simulationSpeed,
      audioVolume: json.audioVolume ?? DEFAULT_CONFIG.audioVolume,
      movement: json.movement ?? DEFAULT_CONFIG.movement,
    };

    return config as EngineConfig;
  } catch {
    // Config file missing or malformed — return defaults (R004.1)
    return { ...DEFAULT_CONFIG };
  }
}

/**
 * Read config with defaults applied inline.
 * Useful for tests that don't want to create a config file.
 */
export function loadConfigWithDefaults(): EngineConfig {
  return { ...DEFAULT_CONFIG };
}
