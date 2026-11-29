// GAME-DEPLOY-AUTOMATION-R007 — Rollback a deployment

export interface RollbackResult {
  success: boolean;
  /** Previous version that was rolled back to */
  previousVersion?: string;
  /** Error message */
  error?: string;
}

/** Manages deployment rollbacks */
export class DeployRollbackManager {
  private history: RollbackEntry[] = [];

  /** Roll back a deployment to a previous version */
  rollback(deployId: string, previousVersion: string): RollbackResult {
    const entry: RollbackEntry = {
      deployId,
      previousVersion,
      rolledBackAt: Date.now(),
      success: true,
    };
    this.history.push(entry);
    return { success: true, previousVersion };
  }

  /** Get rollback history */
  getHistory(deployId?: string): RollbackEntry[] {
    if (!deployId) return this.history;
    return this.history.filter((e) => e.deployId === deployId);
  }
}

export interface RollbackEntry {
  deployId: string;
  previousVersion: string;
  rolledBackAt: number;
  success: boolean;
}
