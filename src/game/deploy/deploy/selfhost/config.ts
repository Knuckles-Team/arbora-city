// GAME-DEPLOY-SELFHOST-R005 — Self-host configuration

export interface SelfHostConfig {
  name: string;
  maxPlayers: number;
  gameMode: string;
  mapName: string;
  port: number;
  env: Record<string, string>;
  volumePath: string;
}

/** Manages self-hosted server configuration */
export class SelfHostConfigManager {
  private configs = new Map<string, SelfHostConfig>();

  /** Save a config */
  save(id: string, config: SelfHostConfig): void {
    this.configs.set(id, config);
  }

  /** Get a config */
  get(id: string): SelfHostConfig | undefined {
    return this.configs.get(id);
  }

  /** Delete a config */
  delete(id: string): boolean {
    return this.configs.delete(id);
  }

  /** List all configs */
  list(): SelfHostConfig[] {
    return Array.from(this.configs.values());
  }
}
