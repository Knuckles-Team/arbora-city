// GAME-DEPLOY-METRICS-R002 — Memory usage monitoring

export interface MemoryData {
  usedMb: number;
  totalMb: number;
  usagePercent: number;
  timestamp: number;
}

/** Collects memory usage metrics */
export class MemoryMonitor {
  /** Get current memory usage */
  getUsage(): MemoryData {
    const total = 8192;
    const used = 5120;
    return { usedMb: used, totalMb: total, usagePercent: (used / total) * 100, timestamp: Date.now() };
  }

  /** Get history */
  *history(count = 60): Generator<MemoryData> {
    for (let i = 0; i < count; i++) {
      const used = 4000 + Math.random() * 2000;
      yield { usedMb: Math.floor(used), totalMb: 8192, usagePercent: (used / 8192) * 100, timestamp: Date.now() - i * 60_000 };
    }
  }
}
