// GAME-SERVER-CREATION-R003 — Template configuration form
// GAME-SERVER-CREATION-R007 — Template validation
// GAME-SERVER-CREATION-R005 — Server presets
// GAME-SERVER-CREATION-R006 — Quick create from preset
// GAME-SERVER-CREATION-R009 — Clone a server
// GAME-SERVER-CREATION-R010 — Delete a template

import type { GameTemplate } from './templates.js';

export interface TemplateConfig {
  /** The base template this config extends */
  templateId?: string;
  /** Custom server name */
  serverName: string;
  /** Maximum players */
  maxPlayers: number;
  /** Game mode */
  gameMode: string;
  /** Map name */
  mapName: string;
  /** Difficulty */
  difficulty: 'easy' | 'normal' | 'hard' | 'expert';
  /** Tick rate */
  tickRate: number;
  /** Public visibility */
  public: boolean;
  /** Password */
  password: string;
  /** Region */
  region: string;
  /** Custom settings */
  custom: Record<string, unknown>;
}

/** Default template config */
export const DEFAULT_TEMPLATE_CONFIG: Partial<TemplateConfig> = {
  maxPlayers: 32,
  gameMode: 'deathmatch',
  mapName: 'starting_map',
  difficulty: 'normal',
  tickRate: 60,
  public: true,
  password: '',
  region: 'us-east',
  custom: {},
};

/** Config form — validates and processes server configuration */
export class ConfigForm {
  /** Build a config from a template with overrides */
  static buildFromTemplate(template: GameTemplate, overrides: Partial<TemplateConfig>): TemplateConfig {
    return {
      templateId: template.id,
      serverName: overrides.serverName ?? template.name,
      maxPlayers: overrides.maxPlayers ?? template.defaultMaxPlayers,
      gameMode: overrides.gameMode ?? template.defaultGameMode,
      mapName: overrides.mapName ?? template.defaultMap,
      difficulty: overrides.difficulty ?? template.defaultDifficulty,
      tickRate: overrides.tickRate ?? 60,
      public: overrides.public ?? true,
      password: overrides.password ?? '',
      region: overrides.region ?? 'us-east',
      custom: { ...overrides.custom },
    };
  }

  /** Validate a config */
  static validate(config: TemplateConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!config.serverName || config.serverName.trim().length === 0) {
      errors.push('Server name is required');
    }
    if (!Number.isInteger(config.maxPlayers) || config.maxPlayers < 1 || config.maxPlayers > 1024) {
      errors.push('Max players must be between 1 and 1024');
    }
    if (!config.gameMode || config.gameMode.trim().length === 0) {
      errors.push('Game mode is required');
    }
    if (!config.mapName || config.mapName.trim().length === 0) {
      errors.push('Map name is required');
    }
    if (!Number.isInteger(config.tickRate) || config.tickRate < 10) {
      errors.push('Tick rate must be at least 10');
    }
    return { valid: errors.length === 0, errors };
  }

  /** Clone a config (deep copy) */
  static clone(config: TemplateConfig): TemplateConfig {
    return {
      ...config,
      custom: { ...config.custom },
    };
  }
}

/** Preset storage — saves and loads server presets */
export class PresetStorage {
  private presets = new Map<string, TemplateConfig>();

  /** Save a preset */
  save(id: string, config: TemplateConfig): void {
    this.presets.set(id, { ...config });
  }

  /** Get a preset by ID */
  get(id: string): TemplateConfig | undefined {
    return this.presets.get(id);
  }

  /** List all preset IDs */
  listIds(): string[] {
    return Array.from(this.presets.keys());
  }

  /** Delete a preset */
  delete(id: string): boolean {
    return this.presets.delete(id);
  }

  /** Get count of saved presets */
  get count(): number {
    return this.presets.size;
  }

  /** Clear all presets */
  clear(): void {
    this.presets.clear();
  }
}
