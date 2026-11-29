// GAME-SERVER-CONFIG-R003 — Default configuration
// GAME-SERVER-CONFIG-R004 — Hot-reload configuration

import type { ServerConfig } from './load.js';
import { DEFAULT_SERVER_CONFIG } from './load.js';

/** Default configurations for common game modes */
export const MODE_DEFAULTS: Record<string, Partial<ServerConfig>> = {
  deathmatch: {
    gameMode: 'deathmatch',
    maxPlayers: 32,
    tickRate: 60,
    antiCheat: true,
  },
  teamdeathmatch: {
    gameMode: 'teamdeathmatch',
    maxPlayers: 64,
    tickRate: 60,
    antiCheat: true,
  },
  capturetheflag: {
    gameMode: 'capturetheflag',
    maxPlayers: 16,
    tickRate: 60,
    antiCheat: true,
  },
  domination: {
    gameMode: 'domination',
    maxPlayers: 32,
    tickRate: 60,
    antiCheat: true,
  },
  survival: {
    gameMode: 'survival',
    maxPlayers: 16,
    tickRate: 30,
    antiCheat: false,
  },
};

/** Deep merge two config objects, preserving prototype chains */
function deepMerge<T extends object>(target: T, source: Partial<T>): T {
  const result = { ...target };
  for (const [key, value] of Object.entries(source)) {
    const typedKey = key as keyof T;
    if (value === null || value === undefined) {
      delete result[typedKey];
    } else if (
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof result[typedKey] === 'object' &&
      result[typedKey] !== null &&
      !Array.isArray(result[typedKey])
    ) {
      (result[typedKey] as object) = deepMerge(result[typedKey] as object, value as object);
    } else {
      result[typedKey] = value as T[Extract<keyof T, string>];
    }
  }
  return result;
}

/** Get defaults for a specific game mode */
export function getModeDefaults(mode: string): Partial<ServerConfig> {
  return MODE_DEFAULTS[mode] ?? {};
}

/** Build a complete config from defaults + mode defaults + user overrides */
export function buildConfig(
  userOverrides: Partial<ServerConfig>,
  mode: string = 'deathmatch',
): ServerConfig {
  const modeDefaults = getModeDefaults(mode);
  return {
    ...DEFAULT_SERVER_CONFIG,
    ...modeDefaults,
    ...userOverrides,
  };
}

/**
 * Hot-reload handler — watches for config file changes and applies them
 * to a live server without restart.
 */
export class ConfigHotReload {
  private config: ServerConfig;
  private changeHandler: ((newConfig: ServerConfig) => void) | null = null;
  private changeHistory: ServerConfig[] = [];
  private readonly maxHistory = 50;

  constructor(initialConfig: ServerConfig) {
    this.config = { ...initialConfig };
  }

  /** Register a change handler */
  onChange(callback: (newConfig: ServerConfig) => void): void {
    this.changeHandler = callback;
  }

  /** Apply a config update (hot-reload) */
  update(partial: Partial<ServerConfig>): ServerConfig {
    const previous = { ...this.config };
    this.config = deepMerge(this.config, partial);

    // Track history
    this.changeHistory.push(previous);
    if (this.changeHistory.length > this.maxHistory) {
      this.changeHistory.shift();
    }

    if (this.changeHandler) {
      this.changeHandler(this.config);
    }

    return this.config;
  }

  /** Get the current config */
  get(): ServerConfig {
    return { ...this.config };
  }

  /** Get the previous config (before the last update) */
  previous(): ServerConfig | undefined {
    if (this.changeHistory.length === 0) return undefined;
    return { ...this.changeHistory[this.changeHistory.length - 1] };
  }

  /** Undo the last config update */
  undo(): ServerConfig | undefined {
    if (this.changeHistory.length === 0) return undefined;
    const previous = this.changeHistory.pop()!;
    this.config = { ...previous };
    if (this.changeHandler) {
      this.changeHandler(this.config);
    }
    return this.config;
  }

  /** Get the number of history entries */
  get historySize(): number {
    return this.changeHistory.length;
  }
}
