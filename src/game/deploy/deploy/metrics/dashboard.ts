// GAME-DEPLOY-METRICS-R006 — Metrics dashboard

export interface DashboardEntry {
  serverId: string;
  cpu: number;
  memory: number;
  players: number;
  status: 'healthy' | 'warning' | 'critical';
  timestamp: number;
}

/** Displays server metrics on a dashboard */
export class MetricsDashboard {
  private entries: DashboardEntry[] = [];

  /** Add/update a dashboard entry */
  update(entry: Omit<DashboardEntry, 'status' | 'timestamp'>): void {
    const e: DashboardEntry = {
      ...entry,
      status: entry.cpu > 90 || entry.memory > 90 ? 'critical' : entry.cpu > 70 || entry.memory > 70 ? 'warning' : 'healthy',
      timestamp: Date.now(),
    };
    const idx = this.entries.findIndex((ex) => ex.serverId === entry.serverId);
    if (idx >= 0) {
      this.entries[idx] = e;
    } else {
      this.entries.push(e);
    }
  }

  /** Get all dashboard entries */
  getEntries(): DashboardEntry[] { return [...this.entries]; }

  /** Get entries by status */
  getByStatus(status: DashboardEntry['status']): DashboardEntry[] {
    return this.entries.filter((e) => e.status === status);
  }
}
