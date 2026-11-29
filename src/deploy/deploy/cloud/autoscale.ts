// GAME-DEPLOY-CLOUD-R004 — Auto-scale cloud instances

export interface ScaleConfig {
  minInstances: number;
  maxInstances: number;
  targetPlayerCount: number;
}

/** Auto-scales cloud instances based on player count */
export class CloudAutoScaler {
  private instanceCount = 1;

  /** Scale based on player count */
  scale(config: ScaleConfig): { newCount: number; action: string } {
    const needed = Math.ceil(config.targetPlayerCount / 100); // 100 players per instance
    const target = Math.max(config.minInstances, Math.min(config.maxInstances, needed));
    const action = target > this.instanceCount ? 'scale-up' : target < this.instanceCount ? 'scale-down' : 'no-change';
    this.instanceCount = target;
    return { newCount: this.instanceCount, action };
  }

  getCount(): number { return this.instanceCount; }
}
