// GAME-DEPLOY-METRICS-R005 — Trigger alert

/** Manages alert notifications */
export class AlertManager {
  private alerts: MetricsAlert[] = [];

  /** Trigger an alert */
  trigger(thresholdId: string, message: string): MetricsAlert {
    const alert: MetricsAlert = {
      id: `alert-${Date.now()}`,
      thresholdId,
      message,
      triggeredAt: Date.now(),
      acknowledged: false,
    };
    this.alerts.push(alert);
    return alert;
  }

  /** Acknowledge an alert */
  acknowledge(id: string): boolean {
    const alert = this.alerts.find((a) => a.id === id);
    if (alert) { alert.acknowledged = true; return true; }
    return false;
  }

  /** Get unacknowledged alerts */
  getActive(): MetricsAlert[] {
    return this.alerts.filter((a) => !a.acknowledged);
  }

  /** Get all alerts */
  getAll(): MetricsAlert[] { return [...this.alerts]; }
}

export interface MetricsAlert {
  id: string;
  thresholdId: string;
  message: string;
  triggeredAt: number;
  acknowledged: boolean;
}
