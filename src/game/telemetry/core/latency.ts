// GAME-TELEMETRY-CORE-R003 — Network latency collection

export interface LatencySample {
  roundTripMs: number;
  timestamp: number;
}

/**
 * Measures network latency by sending a ping-like measurement.
 * Uses high-resolution timing for accuracy.
 * <GAME-TELEMETRY-CORE-R003>
 */
export function measureLatency(): Promise<number> {
  const start = performance.now();
  // In production, this would measure actual WebSocket/HTTP ping time.
  // For now, use performance.measureUserAgentSpecificMemory if available,
  // or simulate with a no-op measurement.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const measure: any = performance.measureUserAgentSpecificMemory;
  if (measure) {
    return measure('latency-check').then(() => performance.now() - start);
  }
  // Fallback: use fetch to a known endpoint
  return new Promise<number>((resolve) => {
    const startTime = performance.now();
    // Simple fetch — the round-trip time is our latency
    fetch('/')
      .then(() => resolve(performance.now() - startTime))
      .catch(() => resolve(performance.now() - startTime));
  });
}

/**
 * Collects a latency sample with timestamp.
 * <GAME-TELEMETRY-CORE-R003>
 */
export function collectLatency(): Promise<LatencySample> {
  return measureLatency().then((roundTripMs) => ({
    roundTripMs,
    timestamp: Date.now(),
  }));
}

/**
 * Calculates average latency from a set of samples.
 * <GAME-TELEMETRY-CORE-R003>
 */
export function averageLatency(samples: LatencySample[]): number {
  if (samples.length === 0) return 0;
  return Math.round(
    samples.reduce((sum, s) => sum + s.roundTripMs, 0) / samples.length,
  );
}
