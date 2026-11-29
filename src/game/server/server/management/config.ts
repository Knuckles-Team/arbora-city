// GAME-SERVER-MANAGEMENT-R007 — Server config management
// GAME-SERVER-MANAGEMENT-R008 — Admin activity logging (audit)

export interface ServerConfigUpdate {
  /** Server ID to update */
  serverId: string;
  /** Config fields to change */
  updates: Partial<ServerConfigField>;
  /** Who requested the change */
  changedBy: string;
  /** Reason for the change */
  reason?: string;
}

export interface ServerConfigField {
  maxPlayers?: number;
  gameMode?: string;
  mapName?: string;
  difficulty?: string;
  tickRate?: number;
  password?: string;
  passworded?: boolean;
  name?: string;
  description?: string;
}

/** Manages server config changes through the control panel */
export class ConfigManager {
  private readonly history = new Map<string, ConfigChange[]>();

  /** Apply a config update to a server */
  applyUpdate(update: ServerConfigUpdate): { success: boolean; error?: string } {
    const changes: ConfigChange = {
      timestamp: Date.now(),
      serverId: update.serverId,
      updates: { ...update.updates },
      changedBy: update.changedBy,
      reason: update.reason,
    };

    if (!this.history.has(update.serverId)) {
      this.history.set(update.serverId, []);
    }
    this.history.get(update.serverId)!.push(changes);
    return { success: true };
  }

  /** Get config change history for a server */
  getHistory(serverId: string): ConfigChange[] {
    return this.history.get(serverId) ?? [];
  }

  /** Get the latest config state (last change per key) */
  getCurrentConfig(serverId: string): Partial<ServerConfigField> {
    const history = this.getHistory(serverId);
    const config: Partial<ServerConfigField> = {};
    for (const change of history) {
      Object.assign(config, change.updates);
    }
    return config;
  }

  /** Count of tracked servers */
  get trackedCount(): number {
    return this.history.size;
  }
}

export interface ConfigChange {
  timestamp: number;
  serverId: string;
  updates: Partial<ServerConfigField>;
  changedBy: string;
  reason?: string;
}
