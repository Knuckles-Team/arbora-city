// GAME-DEPLOY-PANEL-R006 — Panel config

export interface PanelConfigUpdate {
  /** Server ID */
  serverId: string;
  /** Config changes */
  updates: Record<string, string | number | boolean>;
}

/** Manages panel-level configuration */
export class PanelConfig {
  private config: Record<string, string | number | boolean> = {
    refreshIntervalMs: 2000,
    showDebugInfo: false,
    theme: 'dark',
  };

  update(updates: Record<string, string | number | boolean>): void {
    Object.assign(this.config, updates);
  }

  get(key: string): string | number | boolean | undefined {
    return this.config[key];
  }

  getAll(): Record<string, string | number | boolean> {
    return { ...this.config };
  }
}
