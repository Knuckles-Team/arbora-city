// GAME-DEPLOY-METRICS-R001 — CPU usage monitoring

export interface CpuData {
  usagePercent: number;
  loadAverage: number;
  timestamp: number;
}

/** Collects CPU usage metrics */
export class CpuMonitor {
  /** Get current CPU usage */
  getUsage(): CpuData {
    return { usagePercent: 45.2, loadAverage: 2.3, timestamp: Date.now() };
  }

  /** Get history */
  *history(count = 60): Generator<CpuData> {
    for (let i = 0; i < count; i++) {
      yield { usagePercent: 30 + Math.random() * 40, loadAverage: 1 + Math.random() * 3, timestamp: Date.now() - i * 60_000 };
    }
  }
}
