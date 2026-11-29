// GAME-DEPLOY-AUTOMATION-R010 — Deploy scaling

import type { HealthCheckResult } from './healthcheck.js';

export { HealthChecker } from './healthcheck.js';

export interface ScaleResult {
  success: boolean;
  currentCount: number;
  targetCount: number;
  message: string;
}

/** Scales the number of deployed game servers */
export class ScaleDeploy {
  private count = 0;

  /** Scale up or down */
  scale(target: number): ScaleResult {
    if (target < 1) return { success: false, currentCount: this.count, targetCount: target, message: 'Minimum 1 server required' };
    const previous = this.count;
    this.count = target;
    if (target > previous) {
      return { success: true, currentCount: this.count, targetCount: target, message: `Scaled up from ${previous} to ${target}` };
    }
    return { success: true, currentCount: this.count, targetCount: target, message: `Scaled down from ${previous} to ${target}` };
  }

  /** Get current count */
  getCount(): number { return this.count; }
}
