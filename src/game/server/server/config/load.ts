// GAME-SERVER-CONFIG-R001 — Server config loading
import { validateConfig } from './validate.js';

export interface ServerConfig {
  /** Server name visible to players */
  serverName: string;
  /** Maximum player count */
  maxPlayers: number;
  /** Game mode identifier */
  gameMode: string;
  /** Map identifier */
  mapName: string;
  /** Server description */
  description: string;
  /** Difficulty setting */
  difficulty: 'easy' | 'normal' | 'hard' | 'expert';
  /** Tick rate (updates per second) */
  tickRate: number;
  /** Whether the server is public (visible in browser) */
  public: boolean;
  /** Server password (empty = no password) */
  password: string;
  /** Region code */
  region: string;
  /** Enable debug mode */
  debug: boolean;
  /** Enable anti-cheat */
  antiCheat: boolean;
  /** Enable telemetry */
  telemetry: boolean;
  /** Custom configuration entries */
  custom: Record<string, unknown>;
}

export interface ConfigLoadResult {
  /** Whether loading succeeded */
  success: boolean;
  /** The loaded config, if successful */
  config?: ServerConfig;
  /** Error message, if failed */
  error?: string;
}

/** Default server configuration template */
export const DEFAULT_SERVER_CONFIG: ServerConfig = {
  serverName: 'My Game Server',
  maxPlayers: 64,
  gameMode: 'deathmatch',
  mapName: 'starting_map',
  description: 'A default game server',
  difficulty: 'normal',
  tickRate: 60,
  public: true,
  password: '',
  region: 'us-east',
  debug: false,
  antiCheat: true,
  telemetry: true,
  custom: {},
};

/** Config loader — loads server configuration from various sources */
export class ConfigLoader {
  private cache = new Map<string, ConfigLoadResult>();

  /** Load config from a JSON string */
  loadFromJson(json: string): ConfigLoadResult {
    if (this.cache.has(json)) return this.cache.get(json)!;
    try {
      const parsed = JSON.parse(json) as Partial<ServerConfig>;
      const config = this.applyDefaults(parsed);
      const result: ConfigLoadResult = { success: true, config };
      this.cache.set(json, result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to parse config';
      return { success: false, error };
    }
  }

  /** Load config from a partial object, applying defaults */
  loadFromPartial(partial: Partial<ServerConfig>): ConfigLoadResult {
    const config = this.applyDefaults(partial);
    return { success: true, config };
  }

  /** Load config with validation */
  loadAndValidate(partial: Partial<ServerConfig>): ConfigLoadResult {
    const loaded = this.loadFromPartial(partial);
    if (!loaded.success || !loaded.config) return loaded;

    const validation = validateConfig(loaded.config);
    if (!validation.valid) {
      return { success: false, error: validation.errors.join('; ') };
    }
    return loaded;
  }

  /** Apply default values for missing config fields */
  applyDefaults(partial: Partial<ServerConfig>): ServerConfig {
    return { ...DEFAULT_SERVER_CONFIG, ...partial };
  }

  /** Clear the config cache */
  clearCache(): void {
    this.cache.clear();
  }
}
