// GAME-DEPLOY-METRICS-R004 — Alert threshold
// GAME-DEPLOY-METRICS-R005 — Trigger alert

export interface Threshold {
  id: string;
  metric: string;
  operator: 'gt' | 'lt' | 'eq';
  value: number;
  enabled: boolean;
}

export interface Alert {
  id: string;
  thresholdId: string;
  message: string;
  triggeredAt: number;
  acknowledged: boolean;
}

/** Manages alert thresholds */
export class ThresholdManager {
  private thresholds = new Map<string, Threshold>();

  create(metric: string, operator: Threshold['operator'], value: number): Threshold {
    const t: Threshold = {
      id: `thresh-${Date.now()}`,
      metric, operator, value, enabled: true,
    };
    this.thresholds.set(t.id, t);
    return t;
  }

  setEnabled(id: string, enabled: boolean): void {
    const t = this.thresholds.get(id);
    if (t) t.enabled = enabled;
  }

  list(): Threshold[] { return Array.from(this.thresholds.values()); }
  get(id: string): Threshold | undefined { return this.thresholds.get(id); }
}
