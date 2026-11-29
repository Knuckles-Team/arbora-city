// GAME-TELEMETRY-CORE-R002 — Memory usage collection

/**
 * Collects current memory usage from the browser's Performance API.
 * Returns available memory stats or null if unavailable.
 * <GAME-TELEMETRY-CORE-R002>
 */
export function collectMemory(): MemoryUsage | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const perf: any = performance as any;

  if (!perf.memory) {
    // Memory API not available (e.g., Firefox)
    return {
      usedJsHeap: 0,
      totalJsHeap: 0,
      jsHeapLimit: 0,
    };
  }

  return {
    usedJsHeap: perf.memory.usedHeapSizeLimit ?? perf.memory.usedJSHeapSize,
    totalJsHeap: perf.memory.totalJSHeapSize,
    jsHeapLimit: perf.memory.jsHeapSizeLimit,
  };
}

export interface MemoryUsage {
  usedJsHeap: number; // bytes used by JS heap
  totalJsHeap: number; // bytes total in JS heap
  jsHeapLimit: number; // bytes limit of JS heap
}

/**
 * Formats memory usage into a human-readable string.
 * <GAME-TELEMETRY-CORE-R002>
 */
export function formatMemory(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Calculates memory pressure as a percentage (0–100).
 * <GAME-TELEMETRY-CORE-R002>
 */
export function getMemoryPressure(memory: MemoryUsage): number {
  if (memory.jsHeapLimit === 0) return 0;
  return Math.min(100, Math.round((memory.usedJsHeap / memory.jsHeapLimit) * 100));
}
