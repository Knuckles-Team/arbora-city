// GAME-SERVER-CREATION-R002 — Server templates
// GAME-SERVER-CREATION-R003 — Template configuration
// GAME-SERVER-CREATION-R008 — Custom template creation
// GAME-SERVER-CREATION-R010 — Template deletion

export interface GameTemplate {
  /** Unique template identifier */
  id: string;
  /** Template display name */
  name: string;
  /** Description */
  description: string;
  /** Category */
  category: 'gameMode' | 'pvp' | 'pve' | 'roleplay' | 'custom';
  /** Default max players */
  defaultMaxPlayers: number;
  /** Default game mode */
  defaultGameMode: string;
  /** Default map */
  defaultMap: string;
  /** Default difficulty */
  defaultDifficulty: 'easy' | 'normal' | 'hard' | 'expert';
  /** Whether this is a preset (system) template or user-created */
  system: boolean;
  /** Whether this template is active */
  active: boolean;
  /** Icon URL or emoji */
  icon: string;
}

export const DEFAULT_TEMPLATES: GameTemplate[] = [
  {
    id: 'dm-small', name: 'Small Deathmatch', description: 'Quick 1v1 deathmatch',
    category: 'pvp', defaultMaxPlayers: 8, defaultGameMode: 'deathmatch', defaultMap: 'duel_arena',
    defaultDifficulty: 'normal', system: true, active: true, icon: '⚔️',
  },
  {
    id: 'dm-medium', name: 'Deathmatch', description: 'Standard free-for-all',
    category: 'pvp', defaultMaxPlayers: 32, defaultGameMode: 'deathmatch', defaultMap: 'city_center',
    defaultDifficulty: 'normal', system: true, active: true, icon: '💀',
  },
  {
    id: 'tdm-large', name: 'Team Deathmatch', description: 'Large team-based combat',
    category: 'pvp', defaultMaxPlayers: 64, defaultGameMode: 'teamdeathmatch', defaultMap: 'military_base',
    defaultDifficulty: 'hard', system: true, active: true, icon: '🛡️',
  },
  {
    id: 'ctf', name: 'Capture the Flag', description: 'Classic CTF gameplay',
    category: 'gameMode', defaultMaxPlayers: 16, defaultGameMode: 'capturetheflag', defaultMap: 'capture_map',
    defaultDifficulty: 'normal', system: true, active: true, icon: '🚩',
  },
  {
    id: 'survival', name: 'Survival', description: 'Cooperative survival mode',
    category: 'pve', defaultMaxPlayers: 16, defaultGameMode: 'survival', defaultMap: 'island',
    defaultDifficulty: 'hard', system: true, active: true, icon: '🏝️',
  },
  {
    id: 'roleplay', name: 'Roleplay', description: 'Open roleplay server',
    category: 'roleplay', defaultMaxPlayers: 64, defaultGameMode: 'survival', defaultMap: 'city',
    defaultDifficulty: 'easy', system: false, active: true, icon: '🎭',
  },
];

/** Template repository — manages server game templates */
export class TemplateRepository {
  private templates = new Map<string, GameTemplate>();
  private readonly customTemplates: GameTemplate[] = [];

  constructor(systemTemplates: GameTemplate[] = DEFAULT_TEMPLATES) {
    for (const t of systemTemplates) {
      this.templates.set(t.id, t);
    }
  }

  /** Get a template by ID */
  getById(id: string): GameTemplate | undefined {
    return this.templates.get(id);
  }

  /** Get all templates (system + custom) */
  getAll(): GameTemplate[] {
    return [...this.templates.values(), ...this.customTemplates];
  }

  /** Get system templates only */
  getSystem(): GameTemplate[] {
    return Array.from(this.templates.values()).filter((t) => t.system);
  }

  /** Get custom (user-created) templates */
  getCustom(): GameTemplate[] {
    return [...this.customTemplates];
  }

  /** Filter by category */
  byCategory(category: GameTemplate['category']): GameTemplate[] {
    return this.getAll().filter((t) => t.category === category);
  }

  /** Filter active templates only */
  getActive(): GameTemplate[] {
    return this.getAll().filter((t) => t.active);
  }

  /** Create a custom template */
  createCustom(template: Omit<GameTemplate, 'system'>): string {
    const id = `custom_${Date.now()}`;
    const fullTemplate: GameTemplate = { ...template, id, system: false };
    this.customTemplates.push(fullTemplate);
    return id;
  }

  /** Delete a custom template */
  delete(id: string): boolean {
    // Can only delete custom templates
    const index = this.customTemplates.findIndex((t) => t.id === id);
    if (index === -1) return false;
    this.customTemplates.splice(index, 1);
    return true;
  }

  /** Get template count */
  get count(): number {
    return this.templates.size + this.customTemplates.length;
  }
}
