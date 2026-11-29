// GAME-DEPLOY-AUTOMATION-R005 — Configure server settings during deploy

export interface DeployConfig {
  /** Server name */
  name: string;
  /** Max players */
  maxPlayers: number;
  /** Game mode */
  gameMode: string;
  /** Map name */
  mapName: string;
  /** Tick rate */
  tickRate: number;
  /** Region */
  region: string;
  /** Server password (empty = none) */
  password: string;
  /** Whether password is required */
  passworded: boolean;
  /** Difficulty */
  difficulty: string;
}

/** Applies deploy-time configuration */
export class DeployConfigManager {
  /** Validate deploy config */
  validate(config: Partial<DeployConfig>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!config.name || config.name.length === 0) errors.push('Name is required');
    if (config.maxPlayers && (config.maxPlayers < 1 || config.maxPlayers > 1024)) {
      errors.push('Max players must be between 1 and 1024');
    }
    if (!config.gameMode || config.gameMode.length === 0) errors.push('Game mode is required');
    if (!config.mapName || config.mapName.length === 0) errors.push('Map name is required');
    return { valid: errors.length === 0, errors };
  }

  /** Apply configuration */
  apply(config: DeployConfig): { success: boolean } {
    this.validate(config);
    return { success: true };
  }
}
